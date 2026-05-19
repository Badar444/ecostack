import os
import requests
import pandas as pd
from datetime import datetime, timedelta, timezone
from sklearn.ensemble import RandomForestRegressor
import mysql.connector
from dotenv import load_dotenv

print("🤖 EcoStack AI Agent Initializing...")

# 1. LOAD SECURE CREDENTIALS
load_dotenv()
try:
    db = mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "ecostack_db")
    )
    cursor = db.cursor()
    print("✅ AI Agent connected to MySQL.")
except Exception as e:
    print(f"❌ Database connection failed: {e}")
    exit()

# ==========================================
# PHASE 1: DATA INGESTION
# ==========================================
# ==========================================
# PHASE 1: DATA INGESTION
# ==========================================
print("📊 Fetching historical grid data for training...")

# 1% Move: Calculate exact UTC timestamps for the last 24 hours (Required by UK Grid)
now = datetime.now(timezone.utc)
past = now - timedelta(hours=24)

now_iso = now.strftime('%Y-%m-%dT%H:%MZ')
past_iso = past.strftime('%Y-%m-%dT%H:%MZ')

# Dynamically inject the dates into the API URL
url = f'https://api.carbonintensity.org.uk/intensity/{past_iso}/{now_iso}'
response = requests.get(url)

# Bulletproof check: Did the API actually give us a 200 OK status?
if response.status_code != 200:
    print(f"❌ API Error: {response.text}")
    exit()

# Safely extract the 'data' array
json_response = response.json()
data = json_response.get('data', [])

if not data:
    print("❌ No data received from the API.")
    exit()

# Convert JSON to a Pandas DataFrame
df = pd.DataFrame([{
    'timestamp': item['from'],
    'intensity': item['intensity']['actual'] if item['intensity']['actual'] else item['intensity']['forecast']
} for item in data])

# Feature Engineering
df['timestamp'] = pd.to_datetime(df['timestamp'])
df['hour'] = df['timestamp'].dt.hour
df['minute'] = df['timestamp'].dt.minute

# ==========================================
# PHASE 2: THE BRAIN (TRAINING THE MODEL)
# ==========================================
print("🧠 Training Random Forest Regressor...")
# X represents our inputs (Features). y represents our output (Target)
X = df[['hour', 'minute']]
y = df['intensity']

# Initialize and train the model
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)
print("✅ Model training complete.")

# ==========================================
# PHASE 3: PREDICTION & STORAGE
# ==========================================
print("🔮 Generating 24-hour forward predictions...")
predictions_to_save = []

# Generate timestamps for the next 24 hours (in 30-minute blocks)
now = datetime.utcnow()
for i in range(48): 
    future_time = now + timedelta(minutes=30 * i)
    
    # Format the future time for the model
    future_features = pd.DataFrame([{'hour': future_time.hour, 'minute': future_time.minute}])
    
    # The AI makes its prediction!
    predicted_intensity = int(model.predict(future_features)[0])
    
    predictions_to_save.append((future_time.strftime('%Y-%m-%d %H:%M:%S'), predicted_intensity))

# Clear old forecasts so we only keep the freshest data
cursor.execute("TRUNCATE TABLE carbon_forecasts")

# Insert the new AI predictions into your MySQL database
insert_query = "INSERT INTO carbon_forecasts (forecast_time, predicted_intensity) VALUES (%s, %s)"
cursor.executemany(insert_query, predictions_to_save)
db.commit()

print(f"✅ SUCCESS: {cursor.rowcount} future carbon predictions securely saved to EcoStack database.")

cursor.close()
db.close()