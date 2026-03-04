# نظام إدارة مياه الري الذكي - ESP32 Implementation Guide
## دليل برمجة لوحة ESP32

---

## 📋 المحتويات

1. [معلومات الجهاز](#معلومات-الجهاز)
2. [الحساسات والمحركات](#الحساسات-والمحركات)
3. [التركيب الكهربائي](#التركيب-الكهربائي)
4. [بيئة البرمجة](#بيئة-البرمجة)
5. [كود ESP32 الكامل](#كود-esp32-الكامل)
6. [الاختبار والتصحيح](#الاختبار-والتصحيح)

---

## 📡 معلومات الجهاز

### مواصفات ESP32
```
المعالج:        Tensilica Xtensa Dual-Core 32-bit
سرعة المعالج:  240 MHz
ذاكرة RAM:      520 KB
ذاكرة Flash:    16 MB
الجهد:           3.3V / 5V (USB)
الاتصال:        WiFi 802.11 b/g/n, Bluetooth 4.2
عدد المنافذ:    36 GPIO
```

---

## 🔌 الحساسات والمحركات

### 1. حساس الرطوبة (Capacitive Soil Moisture Sensor)
```
مواصفات:
- نطاق القراءة: 0-4095 (ADC)
- الجهد: 3.3V
- الدقة: ±3%
- الاستجابة: 100-200ms

الاتصال:
Pin GND → ESP32 GND
Pin VCC → ESP32 3.3V
Pin AO → ESP32 GPIO34 (ADC0)
Pin DO → GPIO (اختياري، للخرج الرقمي)
```

### 2. حساس درجة الحرارة والرطوبة (DHT22)
```
مواصفات:
- نطاق الحرارة: -40°C ~ 80°C
- نطاق الرطوبة: 0-100% RH
- الدقة: ±0.5°C
- الاتصال: رقمي (One-wire)

الاتصال:
Pin GND → ESP32 GND
Pin VCC → ESP32 5V
Pin DATA → ESP32 GPIO14

أو استخدام DHT11:
Pin GND → ESP32 GND
Pin VCC → ESP32 3.3V
Pin DATA → ESP32 GPIO13
```

### 3. مرحل التحكم في المضخة (Relay Module)
```
مواصفات:
- نوع المرحل: 5V DC Relay
- السعة: 10A @ 250V AC
- وقت التبديل: 5-10ms

الاتصال:
- GND → ESP32 GND
- VCC → 5V (مصدر طاقة منفصل)
- IN → ESP32 GPIO26
- NO/NC → أسلاك المضخة

تحذير: يجب استخدام مصدر طاقة منفصل للمرحل!
```

### 4. مصدر الطاقة
```
ESP32: 5V @ 500mA (USB أو بطارية)
مرحل المضخة: 5V @ 1A
مضخة المياه: 12V @ 2A (منفصل)

يُنصح باستخدام:
- PowerBank 10000mAh للعمل المستمر
- أو مصدر طاقة 5V @ 2A
```

---

## 🔧 التركيب الكهربائي

### مخطط الأسلاك الكامل

```
┌─────────────────┐
│    ESP32        │
├─────────────────┤
│                 │
│ GPIO34 ←─────── │ حساس الرطوبة (AO)
│ GPIO14 ←─────── │ DHT22 (DATA)
│ GPIO26 ────→──┐ │ مرحل (IN)
│ GND  ──────────┤─┼─ حساسات GND
│ 3.3V ──────────┤─┼─ حساسات VCC
│ 5V (USB) ──────┘ │
│                 │
└─────────────────┘
        ↓
┌─────────────────┐
│  Relay Module   │
│    5V DC        │
├─────────────────┤
│ IN ←── GPIO26   │
│ GND ← ESP32 GND │
│ VCC ← 5V منفصل │
│ COM ──→ أسود المضخة
│ NO  ──→ أحمر المضخة
└─────────────────┘
```

---

## 🛠️ بيئة البرمجة

### تثبيت Arduino IDE

```bash
# الخطوة 1: تحميل Arduino IDE
https://www.arduino.cc/en/software

# الخطوة 2: إضافة ESP32 Boards Manager
رابط الإضافة:
https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json

# الخطوة 3: فتح Boards Manager
File → Preferences → Additional Boards Manager URLs
(أضف الرابط أعلاه)

# الخطوة 4: ثبت من Boards Manager
Tools → Board → Boards Manager
ابحث عن "esp32" وثبت من Espressif Systems
```

### المكتبات المطلوبة

```
1. FirebaseESP32 (للاتصال بـ Firebase)
   Sketch → Include Library → Manage Libraries
   ابحث عن "Firebase ESP32 Client"
   ثبت إصدار 4.3.11 أو أحدث

2. DHT sensor library (لقراءة DHT22/DHT11)
   ابحث عن "DHT sensor library by Adafruit"
   ثبت النسخة الأحدث

3. Adafruit Unified Sensor
   (مكتبة تبعية لـ DHT)
```

### خطوات التثبيت

```bash
# افتح Arduino IDE
# انتقل إلى: Sketch → Include Library → Manage Libraries
# ابحث وثبت:
- Firebase ESP32 Client
- DHT sensor library
- Adafruit Unified Sensor
```

---

## 💻 كود ESP32 الكامل

### ملف: `SmartIrrigation.ino`

```cpp
/**
 * نظام إدارة مياه الري الذكي - Smart Irrigation Management System
 * ESP32 IoT Controller
 * 
 * الوظائف:
 * 1. قراءة حساسات الرطوبة والحرارة
 * 2. التحكم في مضخة المياه
 * 3. الاتصال بـ Firebase Realtime Database
 * 4. التعامل مع الأوامر من الواجهة
 * 5. نمط التحكم اليدوي والتلقائي
 * 
 * المؤلف: نظام الري الذكي
 * التاريخ: 2026-02-05
 * النسخة: 1.0.0
 */

#include <WiFi.h>
#include <FirebaseESP32.h>
#include <DHT.h>
#include <addrs.h>

// ============================================
// ⚙️ التكوين والثوابت
// ============================================

// WiFi Configuration
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Firebase Configuration
#define FIREBASE_HOST "farm-hope-xxxxx.firebaseio.com"
#define FIREBASE_AUTH "your-database-secret-key"

// GPIO Pin Definitions
#define MOISTURE_PIN 34         // ADC0 - حساس الرطوبة (Analog)
#define DHT_PIN 14              // Digital - حساس DHT22
#define PUMP_RELAY_PIN 26       // Digital Output - مرحل المضخة
#define DHT_TYPE DHT22          // نوع الحساس

// Farm/Device Configuration
#define DEVICE_ID "ESP32_001"
#define FARM_ID "farm_001"
#define SENSOR_ID "sensor_001"
#define PLOT_ID "plot_001"
#define PUMP_ID "pump_001"

// Time Intervals (في الميلي ثانية)
#define SENSOR_READ_INTERVAL 60000      // قراءة الحساسات كل دقيقة
#define COMMAND_CHECK_INTERVAL 5000     // التحقق من الأوامر كل 5 ثواني
#define AUTO_MODE_CHECK_INTERVAL 60000  // الفحص التلقائي كل دقيقة
#define WIFI_RECONNECT_INTERVAL 30000   // محاولة إعادة الاتصال كل 30 ثانية

// ============================================
// 📦 Objects and Variables
// ============================================

DHT dht(DHT_PIN, DHT_TYPE);
FirebaseData firebaseData;
FirebaseAuth auth;
FirebaseConfig config;

// Timing variables
unsigned long lastSensorReadTime = 0;
unsigned long lastCommandCheckTime = 0;
unsigned long lastAutoModeCheckTime = 0;
unsigned long lastWiFiCheckTime = 0;

// State variables
bool pumpState = false;
bool autoMode = false;
int currentMoisture = 0;
float currentTemperature = 0;
float currentHumidity = 0;
unsigned long pumpStartTime = 0;
int minMoistureThreshold = 40;
int maxMoistureThreshold = 80;
int irrigationDuration = 30;  // بالدقائق
int checkInterval = 60;       // بالثواني

// Status flags
bool wifiConnected = false;
bool firebaseConnected = false;

// ============================================
// 🔌 Sensor Reading Functions
// ============================================

/**
 * قراءة نسبة رطوبة التربة
 * تحويل القيمة الرقمية (0-4095) إلى نسبة مئوية
 * 
 * @return int نسبة الرطوبة (0-100%)
 */
int readMoistureLevel() {
  // قراءة الحساس
  int rawValue = analogRead(MOISTURE_PIN);
  
  // معايرة الحساس (استناداً إلى الاختبار العملي)
  // Dry: ~4095, Wet: ~0
  // يمكن تعديل هذه القيم حسب حساسك المحدد
  int dryValue = 4095;    // القيمة عند التربة الجافة
  int wetValue = 0;       // القيمة عند التربة الرطبة
  
  // تحويل إلى نسبة مئوية
  int moisturePercent = map(rawValue, wetValue, dryValue, 100, 0);
  
  // حد أدنى وأقصى
  return constrain(moisturePercent, 0, 100);
}

/**
 * قراءة درجة الحرارة والرطوبة النسبية من DHT22
 * 
 * @return bool نجاح القراءة
 */
bool readDHTSensor() {
  // قراءة الحرارة
  float temperature = dht.readTemperature();
  
  // قراءة الرطوبة النسبية
  float humidity = dht.readHumidity();
  
  // التحقق من فشل القراءة
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("✗ فشل قراءة DHT!");
    return false;
  }
  
  currentTemperature = temperature;
  currentHumidity = humidity;
  
  return true;
}

/**
 * قراءة جميع الحساسات
 * 
 * @return bool نجاح جميع القراءات
 */
bool readAllSensors() {
  // قراءة الرطوبة
  currentMoisture = readMoistureLevel();
  
  // قراءة DHT
  bool dhtSuccess = readDHTSensor();
  
  if (!dhtSuccess) {
    currentTemperature = 0;
    currentHumidity = 0;
  }
  
  Serial.print("📊 قراءات الحساسات: ");
  Serial.print("رطوبة=");
  Serial.print(currentMoisture);
  Serial.print("% | حرارة=");
  Serial.print(currentTemperature);
  Serial.print("°C | رطوبة نسبية=");
  Serial.print(currentHumidity);
  Serial.println("%");
  
  return true;
}

// ============================================
// 🚰 Pump Control Functions
// ============================================

/**
 * تشغيل أو إيقاف المضخة
 * 
 * @param bool state true = تشغيل، false = إيقاف
 */
void controlPump(bool state) {
  if (state && !pumpState) {
    // تشغيل المضخة
    digitalWrite(PUMP_RELAY_PIN, HIGH);
    pumpState = true;
    pumpStartTime = millis();
    
    Serial.println("✓ تم تشغيل المضخة");
    
  } else if (!state && pumpState) {
    // إيقاف المضخة
    digitalWrite(PUMP_RELAY_PIN, LOW);
    pumpState = false;
    
    unsigned long runDuration = (millis() - pumpStartTime) / 1000;  // بالثواني
    Serial.print("✓ تم إيقاف المضخة بعد ");
    Serial.print(runDuration);
    Serial.println(" ثانية");
  }
}

/**
 * الحصول على حالة المضخة الحالية
 * 
 * @return String "on" أو "off"
 */
String getPumpStateString() {
  return pumpState ? "on" : "off";
}

// ============================================
// 📡 WiFi Functions
// ============================================

/**
 * الاتصال بشبكة WiFi
 */
void connectToWiFi() {
  Serial.print("🔌 الاتصال بـ WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ تم الاتصال بـ WiFi");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    wifiConnected = true;
  } else {
    Serial.println("\n✗ فشل الاتصال بـ WiFi");
    wifiConnected = false;
  }
}

/**
 * فحص اتصال WiFi وإعادة الاتصال إذا لزم الأمر
 */
void checkWiFiConnection() {
  if (WiFi.status() != WL_CONNECTED) {
    if (millis() - lastWiFiCheckTime >= WIFI_RECONNECT_INTERVAL) {
      Serial.println("⚠️ فقدان اتصال WiFi، إعادة محاولة...");
      connectToWiFi();
      lastWiFiCheckTime = millis();
    }
  } else {
    wifiConnected = true;
  }
}

// ============================================
// 🔥 Firebase Functions
// ============================================

/**
 * تهيئة Firebase
 */
void initializeFirebase() {
  Serial.println("🔥 تهيئة Firebase...");
  
  config.database_url = FIREBASE_HOST;
  config.api_key = FIREBASE_AUTH;
  config.token_status_callback = tokenStatusCallback;
  config.max_retries = 3;
  config.timeout.serverResponse = 10 * 1000;
  
  // بدء Firebase
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  Serial.println("✓ تم تهيئة Firebase");
}

/**
 * رد نداء حالة الرمز (Token Status Callback)
 */
void tokenStatusCallback(TokenInfo info) {
  if (info.status == token_status_ready) {
    firebaseConnected = true;
    Serial.println("✓ Firebase token جاهز");
  }
}

/**
 * تحديث آخر قراءة من الحساسات في Firebase
 */
void updateLastSensorReading() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String path = "sensors/" + String(FARM_ID) + "/" + String(SENSOR_ID) + "/lastReading";
  
  FirebaseJson json;
  json.set("moisture", currentMoisture);
  json.set("temperature", currentTemperature, 1);  // دقة عشرية واحدة
  json.set("humidity", currentHumidity, 1);
  json.set("timestamp", (long)millis());
  json.set("signal", WiFi.RSSI());  // RSSI بدلاً من signal strength
  
  if (Firebase.setJSON(firebaseData, path.c_str(), json)) {
    Serial.println("📤 تم تحديث قراءات الحساسات");
  } else {
    Serial.println("✗ فشل تحديث الحساسات: " + String(firebaseData.errorReason()));
  }
}

/**
 * إضافة قراءة جديدة إلى السجل التاريخي
 */
void addSensorReadingToHistory() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String readingId = String(millis());
  String path = "sensors/" + String(FARM_ID) + "/" + String(SENSOR_ID) + 
                "/readings/" + readingId;
  
  FirebaseJson json;
  json.set("moisture", currentMoisture);
  json.set("temperature", currentTemperature, 1);
  json.set("humidity", currentHumidity, 1);
  json.set("timestamp", (long)millis());
  
  Firebase.setJSON(firebaseData, path.c_str(), json);
}

/**
 * تحديث حالة المضخة في Firebase
 */
void updatePumpStatus() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String path = "pumps/" + String(FARM_ID) + "/" + String(PUMP_ID) + "/status";
  
  FirebaseJson json;
  json.set("state", getPumpStateString().c_str());
  json.set("mode", autoMode ? "auto" : "manual");
  json.set("lastToggleTime", (long)millis());
  json.set("emergencyStop", false);
  
  if (pumpState) {
    unsigned long runningTime = (millis() - pumpStartTime) / 1000;
    json.set("runningTime", (long)runningTime);
  } else {
    json.set("runningTime", 0);
  }
  
  Firebase.setJSON(firebaseData, path.c_str(), json);
}

/**
 * فحص الأوامر الجديدة من Firebase
 */
void checkForCommands() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String path = "pumps/" + String(FARM_ID) + "/" + String(PUMP_ID) + "/commands";
  
  if (Firebase.getJSON(firebaseData, path.c_str())) {
    FirebaseJson &json = firebaseData.jsonObject();
    
    // البحث عن أي أمر بحالة pending
    size_t len = json.iteratorBegin();
    FirebaseJson::IteratorValue value;
    
    while (json.iteratorGet(value)) {
      String key = value.key;
      value.type = FirebaseJson::JSON_OBJECT;
      
      FirebaseJson subJson;
      json.getObject(key, subJson);
      
      // التحقق من الحالة
      String status = subJson.getString("status", "");
      
      if (status == "pending") {
        // تنفيذ الأمر
        String action = subJson.getString("action", "");
        String reason = subJson.getString("reason", "");
        
        if (action == "turn_on") {
          Serial.println("📥 أمر: تشغيل المضخة");
          controlPump(true);
        } else if (action == "turn_off") {
          Serial.println("📥 أمر: إيقاف المضخة");
          controlPump(false);
        }
        
        // تحديث حالة الأمر
        String commandPath = path + "/" + key + "/status";
        Firebase.setString(firebaseData, commandPath.c_str(), "executed");
        
        String acknowledgedPath = path + "/" + key + "/acknowledgedAt";
        Firebase.setInt(firebaseData, acknowledgedPath.c_str(), millis());
      }
      
      value = json.valueAt();
    }
    
    json.iteratorEnd();
  }
}

/**
 * جلب إعدادات الري من Firebase
 */
void fetchIrrigationSettings() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String path = "irrigation/" + String(FARM_ID) + "/settings";
  
  if (Firebase.getJSON(firebaseData, path.c_str())) {
    FirebaseJson &json = firebaseData.jsonObject();
    
    // جلب القيم الافتراضية أو المحدثة
    minMoistureThreshold = json.getInt("minMoistureThreshold", 40);
    maxMoistureThreshold = json.getInt("maxMoistureThreshold", 80);
    irrigationDuration = json.getInt("irrigationDuration", 30);
    checkInterval = json.getInt("checkInterval", 60);
    
    Serial.println("⚙️ تم تحديث إعدادات الري:");
    Serial.print("   الحد الأدنى: ");
    Serial.print(minMoistureThreshold);
    Serial.print("% | الحد الأقصى: ");
    Serial.println(maxMoistureThreshold);
    Serial.print("%");
  }
}

/**
 * الاستماع إلى تغيير الوضع (auto/manual)
 */
void checkOperationMode() {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String path = "pumps/" + String(FARM_ID) + "/" + String(PUMP_ID) + "/status/mode";
  
  if (Firebase.getString(firebaseData, path.c_str())) {
    String mode = firebaseData.stringData();
    
    if (mode == "auto" && !autoMode) {
      autoMode = true;
      Serial.println("🤖 تم تفعيل الوضع التلقائي");
    } else if (mode == "manual" && autoMode) {
      autoMode = false;
      Serial.println("👤 تم تفعيل الوضع اليدوي");
    }
  }
}

/**
 * تسجيل حدث في السجل
 */
void logEvent(String action, String reason, int duration = 0) {
  if (!firebaseConnected || !Firebase.ready()) return;
  
  String logId = String(millis());
  String path = "irrigation/" + String(FARM_ID) + "/logs/" + logId;
  
  FirebaseJson json;
  json.set("action", action.c_str());
  json.set("pumpId", PUMP_ID);
  json.set("reason", reason.c_str());
  json.set("timestamp", (long)millis());
  
  if (duration > 0) {
    json.set("duration", duration);
  }
  
  json.set("moisture", currentMoisture);
  json.set("temperature", currentTemperature, 1);
  
  Firebase.setJSON(firebaseData, path.c_str(), json);
}

// ============================================
// 🤖 Auto Mode Logic
// ============================================

/**
 * فحص وتنفيذ منطق الري التلقائي
 */
void handleAutoMode() {
  if (!autoMode) return;
  
  // التحقق من الحد الأدنى للرطوبة
  if (currentMoisture < minMoistureThreshold && !pumpState) {
    Serial.println("🤖 الرطوبة منخفضة جداً! تشغيل تلقائي...");
    controlPump(true);
    logEvent("pump_on", "auto_threshold");
    
    // حفظ وقت البداية لحساب المدة
    pumpStartTime = millis();
  }
  
  // التحقق من الحد الأقصى للرطوبة
  if (currentMoisture > maxMoistureThreshold && pumpState) {
    unsigned long runningTime = (millis() - pumpStartTime) / 1000;
    Serial.println("🤖 الرطوبة كافية! إيقاف تلقائي...");
    controlPump(false);
    logEvent("pump_off", "auto_threshold", runningTime);
  }
}

// ============================================
// ⏰ Main Setup Function
// ============================================

void setup() {
  // بدء الاتصال التسلسلي
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n");
  Serial.println("╔════════════════════════════════════════════════════╗");
  Serial.println("║   نظام إدارة مياه الري الذكي - Smart Irrigation   ║");
  Serial.println("║              ESP32 IoT Controller                   ║");
  Serial.println("╚════════════════════════════════════════════════════╝");
  Serial.println("");
  
  // تهيئة المنافذ
  pinMode(PUMP_RELAY_PIN, OUTPUT);
  digitalWrite(PUMP_RELAY_PIN, LOW);  // إيقاف المضخة افتراضياً
  
  Serial.println("✓ تم تهيئة المنافذ");
  
  // تهيئة DHT
  dht.begin();
  Serial.println("✓ تم تهيئة حساس DHT22");
  
  // الاتصال بـ WiFi
  connectToWiFi();
  delay(1000);
  
  // تهيئة Firebase
  initializeFirebase();
  delay(2000);
  
  // جلب الإعدادات الأولية
  fetchIrrigationSettings();
  
  Serial.println("");
  Serial.println("🚀 نظام الري الذكي جاهز للعمل!");
  Serial.println("");
}

// ============================================
// 🔄 Main Loop Function
// ============================================

void loop() {
  // فحص اتصال WiFi
  checkWiFiConnection();
  
  // قراءة الحساسات (كل دقيقة)
  if (millis() - lastSensorReadTime >= SENSOR_READ_INTERVAL) {
    readAllSensors();
    updateLastSensorReading();
    addSensorReadingToHistory();
    updatePumpStatus();
    
    lastSensorReadTime = millis();
  }
  
  // فحص الأوامر (كل 5 ثوان)
  if (millis() - lastCommandCheckTime >= COMMAND_CHECK_INTERVAL) {
    checkForCommands();
    checkOperationMode();
    
    lastCommandCheckTime = millis();
  }
  
  // الفحص التلقائي للري (كل دقيقة)
  if (millis() - lastAutoModeCheckTime >= AUTO_MODE_CHECK_INTERVAL) {
    fetchIrrigationSettings();
    handleAutoMode();
    
    lastAutoModeCheckTime = millis();
  }
  
  // تأخير صغير لتجنب استهلاك CPU
  delay(100);
}

// ============================================
// 🔧 وظائف إضافية اختيارية
// ============================================

/**
 * دالة للطباعة على Serial (للتصحيح)
 */
void printDeviceStatus() {
  Serial.println("\n📊 حالة الجهاز:");
  Serial.print("WiFi: ");
  Serial.println(wifiConnected ? "✓ متصل" : "✗ غير متصل");
  Serial.print("Firebase: ");
  Serial.println(firebaseConnected ? "✓ متصل" : "✗ غير متصل");
  Serial.print("المضخة: ");
  Serial.println(pumpState ? "🔴 مشغلة" : "🟢 معطلة");
  Serial.print("الوضع: ");
  Serial.println(autoMode ? "🤖 تلقائي" : "👤 يدوي");
  Serial.print("الرطوبة: ");
  Serial.print(currentMoisture);
  Serial.println("%");
  Serial.println("");
}
```

---

## 🧪 الاختبار والتصحيح

### 1. اختبار الاتصال الأساسي

```cpp
// أضف هذا في setup() للاختبار الأولي
void testConnections() {
  // اختبار الحساس
  Serial.println("🧪 اختبار حساس الرطوبة...");
  int reading = analogRead(MOISTURE_PIN);
  Serial.print("القراءة الخام: ");
  Serial.println(reading);
  Serial.print("الرطوبة: ");
  Serial.print(readMoistureLevel());
  Serial.println("%");
  
  // اختبار DHT
  Serial.println("🧪 اختبار DHT22...");
  readDHTSensor();
  Serial.print("الحرارة: ");
  Serial.print(currentTemperature);
  Serial.print("°C، الرطوبة: ");
  Serial.print(currentHumidity);
  Serial.println("%");
  
  // اختبار المضخة
  Serial.println("🧪 اختبار المضخة...");
  controlPump(true);
  delay(3000);
  controlPump(false);
  Serial.println("✓ اختبار المضخة انتهى");
}
```

### 2. رسائل التصحيح

```
✓ = عملية ناجحة
✗ = عملية فاشلة
📊 = قراءات وبيانات
📤 = إرسال بيانات
📥 = استقبال أوامر
⚙️ = إعدادات
🤖 = عملية تلقائية
👤 = عملية يدوية
🔌 = اتصال
🔥 = Firebase
🧪 = اختبار
```

### 3. معالجة الأخطاء الشائعة

```
❌ فشل قراءة DHT
   - تحقق من الاتصال الكهربائي
   - استبدل المقاومة عند الضرورة (4.7k أوم)

❌ فشل الاتصال بـ WiFi
   - تحقق من SSID وكلمة المرور
   - تأكد من قوة الإشارة

❌ فشل الاتصال بـ Firebase
   - تحقق من رابط Database
   - تحقق من مفتاح الوصول
   - تأكد من Security Rules
```

---

## 📚 مراجع مفيدة

- [ESP32 Arduino Core](https://github.com/espressif/arduino-esp32)
- [FirebaseESP32 Documentation](https://github.com/mobizt/Firebase-ESP32)
- [DHT22 Datasheet](https://www.adafruit.com/datasheets/DHT22.pdf)
- [Capacitive Soil Moisture Sensor](https://en.pinecone.io/docs/dht22/)

---

**آخر تحديث:** 5 فبراير 2026
**النسخة:** 1.0.0
**الحالة:** جاهز للاستخدام
