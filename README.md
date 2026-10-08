สร้าง Interactive Web App Mockup (Single Page Application หรือมี Navigation ชัดเจน) ชื่อ "UniHub" แพลตฟอร์มค้นหาและจองห้อง/พื้นที่ว่างในมหาวิทยาลัยแบบเรียลไทม์ โทนสีโมเดิร์นคลีน (Dark/Light สไตล์ Minimalist Dashboard) เน้น UX/UI ที่กดเล่นได้จริงด้วย Mock Data

### 1. Header & Navigation Bar
- โลโก้ "UniHub" พร้อม Slogan สั้นๆ: "Find your space. Before you get there."
- แถบเมนูนำทาง: 
  - [Explore / ค้นหาห้อง]
  - [My Bookings / รายการจองของฉัน] (มี Badge ตัวเลขแจ้งเตือน)
  - [Profile / โปรไฟล์นักศึกษา] (Mockup ชื่อ "C - CS Student")

### 2. แถบตัวกรองอัจฉริยะ (Smart Filters Bar)
- **Search Input:** ค้นหาตามชื่อห้อง หรือชื่ออาคาร (เช่น ตึก 7, ตึก 11, หอสมุด)
- **ประเภทห้อง (Room Type):** Dropdown/Chips เลือกได้: ทั้งหมด, ห้องประชุมกลุ่ม, ห้องเรียนว่าง, Silent Zone, Co-working Space
- **จำนวนความจุ (Capacity):** ปรับ Slider หรือเลือกขนาด (1-2 คน, 3-6 คน, 7-12 คน)
- **สิ่งอำนวยความสะดวก (Amenities Toggle):** ปลั๊กไฟ (Power Outlet), ไวท์บอร์ด (Whiteboard), จอ TV/Projector, แอร์
- **สลับมุมมอง (View Mode):** สลับระหว่าง "Card View" และ "Floor Map View (Interactive Map จำลอง)"

### 3. ส่วนแสดงผลรายการห้อง (Room Cards / Grid View)
- แสดง Mock Data อย่างน้อย 6-8 ห้อง โดยมีสถานะ Real-time ชัดเจน:
  - 🟢 **Available (ว่าง):** แสดงปุ่มสีเขียว "จองทันที (Book Now)"
  - 🟡 **Busy Soon (ว่างอีก 30 นาที):** แสดงเวลาที่ว่างถัดไป พร้อมปุ่มจองล่วงหน้า
  - 🔴 **Occupied (ไม่ว่าง):** แสดงเวลาคาดว่าจะว่าง ปุ่ม Disable หรือกดแจ้งเตือนเมื่อห้องว่าง
- ข้อมูลในการ์ดแต่ละใบ:
  - รูปห้อง, ชื่อห้อง, ตึก, ชั้น
  - ป้าย Tags สิ่งอำนวยความสะดวก (ไอคอนปลั๊กไฟ, ไวท์บอร์ด)
  - แถบ Occupancy / ความหนาแน่นของคน (เช่น 2/6 ที่นั่ง)
  - ระดับเสียง: 🤫 Silent หรือ 🗣️ Discussion Zone

### 4. Interactive Modals & Flows (ฟีเจอร์ที่ต้องกดโต้ตอบได้จริง)

1. **Modal: ทำการจอง (Booking Modal)**
   - เมื่อกดปุ่ม "จองทันที" จะมี Modal เด้งขึ้นมา
   - ให้เลือกช่วงเวลา (Time Slot): เช่น 13:00 - 14:00, 14:00 - 15:00
   - จำนวนผู้ใช้งาน (Guest Count)
   - สรุปกฎการใช้งาน: "ต้อง Check-in ภายใน 15 นาทีผ่าน QR Code หน้าห้อง มิฉะนั้นระบบจะยกเลิกอัตโนมัติ"
   - เมื่อกด "ยืนยันการจอง":
     - เปลี่ยนสถานะห้องในการ์ดเป็น 🔴 Occupied ทันที
     - นำข้อมูลไปเพิ่มในแถบ "My Bookings"
     - แสดง Toast/Alert แจ้งเตือนสำเร็จ พร้อมปุ่มเปิดดู Booking Pass

2. **หน้า/Modal: ตั๋วการจอง (Booking Pass & Anti-Ghost Check-in)**
   - แสดง QR Code จำลองสำหรับสแกนเข้าห้อง
   - นาฬิกานับถอยหลัง Check-in Countdown (จำลอง 15:00 นาที)
   - ปุ่มกดจำลอง:
     - [จำลองสแกน Check-in] -> เมื่อกดแล้วสถานะเปลี่ยนเป็น "Checked-in สำเร็จ"
     - [แชร์ลิงก์ให้เพื่อนร่วมกลุ่ม] -> จำลอง Copy link ลง Clipboard
     - [ยกเลิกการจอง] -> คืนสถานะห้องกลับเป็นว่าง 🟢

3. **Floor Map View (Interactive Simulator)**
   - แผนที่ผังชั้นแบบจำลอง (Grid/SVG Layout)
   - แต่ละบล็อกห้องมีสีตามสถานะ (เขียว/เหลือง/แดง)
   - เมื่อคลิกบล็อกห้อง สามารถพรีวิวข้อมูลและกดจองได้เช่นเดียวกับการ์ด

### 5. Tech Stack & State Management
- ใช้ Tailwind CSS สำหรับ Styling และ Responsive รองรับทั้ง Mobile และ Desktop
- ใช้ React State หรือ Local Storage จำลองการอัปเดตสถานะห้องแบบ Real-time โดยไม่ต้องมี Backend จริง