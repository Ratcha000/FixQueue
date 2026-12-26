# เว็บตัวอย่าง (Demo) บน Netlify

Branch `demo` คือเว็บตัวอย่างไว้ให้คนที่สนใจเข้ามาลองใช้ **ไม่เชื่อม Google Sheet จริงเลย**
- ใช้ข้อมูลสมมติในหน่วยความจำเสมอ (บังคับไว้ในโค้ด [`server/sheets.js`](../server/sheets.js) แม้จะตั้ง `APPS_SCRIPT_URL` ไว้ก็ไม่ใช้)
- ข้อมูลตัวอย่างอยู่ใน [`server/demoData.js`](../server/demoData.js) และสร้างใหม่ทุกครั้งที่เซิร์ฟเวอร์เริ่มทำงาน สิ่งที่ผู้ชมกรอกจะหายไปเอง
- หน้าแอดมิน รหัสผ่าน `demo` (ตายตัว)
- ชื่อร้านสมมติแก้ได้ที่ [`client/src/brand.js`](../client/src/brand.js)

> เว็บจริงยัง deploy จาก branch `main` บน Render เหมือนเดิม **อย่า merge `demo` เข้า `main`**

## ตั้งค่า Netlify (ครั้งเดียว)

1. ไปที่ [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → เลือก repo นี้
2. **Branch to deploy:** `demo`
3. **Base directory:** `deploy-netlify` (ค่าอื่นปล่อยว่าง ระบบอ่านจาก `netlify.toml` เอง)
4. **Environment variables**

   | ตัวแปร | ค่า |
   |---|---|
   | `JWT_SECRET` | ข้อความสุ่มยาวๆ |
   | `VITE_LINE_URL` | ลิงก์ LINE ของคุณ (สำหรับคนที่สนใจจ้างทำเว็บ) |

   **ห้ามใส่** `APPS_SCRIPT_URL` / `APPS_SCRIPT_SECRET` (โค้ดไม่ใช้อยู่แล้ว แต่ไม่ควรเก็บความลับของเว็บจริงไว้ที่นี่)
5. กด **Deploy** แล้วเปิด `https://ชื่อเว็บ.netlify.app/api/health` ต้องเห็น `{"ok":true}`
6. (แนะนำ) **Site configuration → Build & deploy → Branches and deploy contexts** เลือก Branch deploys: **None** และปิด Deploy previews ให้ build เฉพาะ `demo`
7. เปลี่ยนชื่อเว็บได้ที่ **Site configuration → Change site name** เช่น `queue-demo.netlify.app`

## อัปเดตเว็บตัวอย่าง

```bash
git checkout demo
# แก้ไข แล้ว
git commit -am "..."
git push
```

ถ้าอยากเอาฟีเจอร์ใหม่จากเว็บจริงมาด้วย: `git checkout demo && git merge main` (ระวังอย่าให้ไฟล์ demo ไปทับ main)

## ข้อควรรู้

- Netlify Function อาจรีสตาร์ทหรือมีหลายเครื่องพร้อมกัน บางครั้งเช็คคิวที่เพิ่งลงอาจไม่เจอ หรือข้อมูลกลับเป็นค่าเริ่มต้น เป็นเรื่องปกติของเว็บตัวอย่าง
- ระบบจำกัดการลงคิว/เช็คคิวต่อ IP ยังทำงาน กันคนส่งรัวๆ
