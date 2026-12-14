# agent-workflow-skills
[![skills.sh](https://skills.sh/b/kittipongkraseatho/agent-workflow-skills)](https://skills.sh/kittipongkraseatho/agent-workflow-skills)

[English](README.md) · **ไทย**

Skill สำหรับ AI coding agent (Claude Code, Codex, Cursor, GitHub Copilot และ Antigravity) ตอนนี้มี 1 ตัว: **`agentic-setup`**

## agentic-setup ทำอะไร

สั่งครั้งเดียว AI จะตั้งค่า repo ของคุณให้ agent ทุกตัวทำงานแบบเดียวกัน:

1. **อ่านกฎจากไฟล์เดียว** คือ `CLAUDE.md`
2. **โหลด skill ที่ตรงกับงานก่อนแตะโค้ด** เพราะมี hook คอยเตือนทุกครั้งที่สั่งงาน
3. **ทำงานตามขั้นตอนเดียวกัน** ตั้งแต่รับงานจนเปิด PR โดยมีคนอนุมัติในจุดสำคัญ

## วิธีใช้

**1. ติดตั้ง skill** (ต้องมี Node.js):

```bash
npx skills add kittipongkraseatho/agent-workflow-skills --skill agentic-setup -g
```

`-g` คือติดตั้งระดับเครื่อง ใช้ได้กับทุก repo

**2. เปิด Claude Code ใน repo นั้น แล้วพิมพ์:**

```text
ตั้งค่า agentic setup ให้ repo นี้
```

**3. ตอบคำถามสั้นๆ** ที่ AI อ่านจากโค้ดเองไม่ได้ เช่น กฎที่ห้ามละเมิด, PR เข้า branch ไหน แล้วกดยืนยันรายการ skill ที่จะติดตั้ง

**4. Review แล้ว merge PR** ที่ AI เปิดให้

## สิ่งที่ได้ใน repo

| ไฟล์ | หน้าที่ |
|---|---|
| `CLAUDE.md` | กฎทั้งหมดของ repo และตารางว่างานแบบไหนใช้ skill ตัวไหน |
| `AGENTS.md` | ชี้ให้ Codex, Cursor และ Antigravity ไปอ่าน `CLAUDE.md` (ไม่มีกฎซ้ำ) |
| `.github/copilot-instructions.md` | ตัวชี้แบบเดียวกันสำหรับ GitHub Copilot (เฉพาะทีมที่ใช้) |
| `.claude/hooks/skill-reminder.mjs` | hook ที่อ่านตาราง skill จาก `CLAUDE.md` มาเตือน AI ทุกครั้งที่สั่งงาน |
| `.claude/skills/` และ `.agents/skills/` | skill ชุดเดียวกันสำหรับทุก agent (Claude Code อ่านที่แรก ตัวอื่นอ่านที่หลัง) |
| `skills-lock.json` | ล็อกเวอร์ชันของ skill ทุกคนในทีมได้ชุดเดียวกัน |
| `docs/agents/` | กติกาของแต่ละขั้นในการส่งมอบงาน (เลือกติดตั้งได้) |
| `docs/wiki/` | wiki ความรู้ของระบบที่ AI เขียนและอัปเดตเอง บอกว่าระบบทำงานยังไงตอนนี้ (เลือกติดตั้งได้) |
| `.claude/agentic-setup/verify.mjs` | ตรวจว่าการตั้งค่าทั้งหมดครบและสอดคล้องกัน |
| `.github/workflows/agentic-setup.yml` | รันการตรวจนั้นทุก PR ที่แตะไฟล์ของ agent (GitHub Actions) |

## หลังติดตั้ง AI ทำงานยังไง

```text
คุณสั่งงาน
  → hook เตือนตาราง skill
  → AI อ่านกฎใน CLAUDE.md แล้วโหลด skill ที่ตรงกับงาน
  → คุยให้เข้าใจตรงกัน → เขียน spec → แตกเป็น tickets   (คุณอนุมัติ)
  → เขียนโค้ดแบบ test ก่อน (skill `tdd` ติดตั้งให้ทุกครั้ง)
  → รัน lint + test จนเขียว → AI review โค้ดตัวเอง
  → เปิด PR                                              (คุณ review และ merge)
  → /retro เอาบทเรียนกลับไปปรับกฎ
```

งานเล็กข้ามขั้น spec และ tickets ได้

## Wiki ความรู้ของระบบ (เลือกติดตั้งได้)

AI จำอะไรข้าม session ไม่ได้ ทุกครั้งจึงต้องไล่อ่านโค้ดใหม่เพื่อเข้าใจระบบ เมื่อมี wiki AI จะอ่านหน้าของ module ก่อนแก้ และอัปเดตหน้านั้นใน PR เดียวกันเมื่อ behavior เปลี่ยน ตัวเลขและชื่อทุกตัวในหน้า wiki ย้อนกลับไปหาบันทึกต้นทางใน `docs/wiki/raw/` ได้ จึงตรวจสอบได้ ไม่ต้องเชื่อเฉยๆ นอกจากนี้ยังใส่เอกสาร requirement หรือบันทึกการประชุมเข้าไป แล้วถามคำถามจาก wiki ได้

แนวทางนี้คือ LLM wiki ของ Andrej Karpathy โดยใช้ skill [`karpathy-llm-wiki`](https://github.com/Astro-Han/karpathy-llm-wiki) ต้นทุนคือทุก PR ที่เปลี่ยน behavior ต้องอัปเดต wiki ด้วย

## ใช้กับ stack ไหนได้

ใช้ได้ทุก stack ขั้นตอนการทำงานไม่ขึ้นกับภาษา ส่วน skill เฉพาะ stack มีรายการที่คัดไว้แล้วสำหรับ NestJS, Nuxt, Vue, Redis และ Go ถ้าเป็น stack อื่น AI จะค้นหาแล้วให้คุณเลือกก่อนติดตั้ง

ทดสอบแล้วกับ monorepo (NestJS + Nuxt) และ service ภาษา Go

## ตรวจว่าตั้งค่าครบ

```bash
node .claude/agentic-setup/verify.mjs .
```

ผ่านเมื่อบรรทัดสุดท้ายขึ้นว่า checks passed ครบทุกข้อ CI รันคำสั่งเดียวกันนี้ทุก PR ที่แก้ `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/`, `skills-lock.json`, `.github/copilot-instructions.md`, `docs/agents/` หรือ `docs/wiki/` การตั้งค่าที่พังจึงไม่หลุดเข้าไปโดยไม่มีใครเห็น ถ้าต้องการให้ merge ไม่ได้จนกว่าจะผ่าน ให้ตั้ง `agentic-setup / verify` เป็น required check ใน branch protection หรือ ruleset

## ความปลอดภัย

`agentic-setup` เปลี่ยนวิธีทำงานของ agent ใน repo ของคุณ จึงขอบอกให้ชัดว่ามันทำอะไรบ้าง

**สิ่งที่ทำบนเครื่องของคุณ**

- เขียนไฟล์เฉพาะใน repo: `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/`, `docs/agents/`, `docs/wiki/`, `skills-lock.json`, `.github/copilot-instructions.md` (ถ้าใช้ Copilot), `.github/workflows/agentic-setup.yml`
- job ใน CI อ่าน repo อย่างเดียว: `contents: read`, `actions/checkout` ล็อกไว้ที่ commit และไม่เก็บ credential ไว้หลัง checkout
- เพิ่ม hook หนึ่งตัวใน `.claude/settings.json` ซึ่งรัน script Node ขนาดเล็กทุกครั้งที่สั่งงาน
- รัน `npx skills@1.9.0 add` เพื่อติดตั้ง skill จาก repo GitHub ของคนอื่น โดยล็อกแต่ละตัวไว้ที่ commit ที่แน่นอน

skill นี้ไม่ขอสิทธิ์ sudo ไม่แก้ไฟล์นอก repo และไม่เรียกเครือข่ายเอง ส่วน hook อ่านแค่ `CLAUDE.md` กับ `skills-lock.json`

**ทำไมเครื่องมือตรวจความปลอดภัยถึงเตือน**

ผลตรวจของ Snyk บน skills.sh ให้ระดับ medium จากสามข้อ ทั้งสามข้อมาจากหน้าที่ของ skill นี้เอง จึงไม่มีทางหายไป ด้านล่างคือความหมายของแต่ละข้อและสิ่งที่จำกัดความเสี่ยงไว้

1. **W011 เนื้อหาจากบุคคลอื่น** skill คือชุดคำสั่งที่ agent จะทำตาม skill ที่ไม่ดีจึงเป็นความเสี่ยงจริง ก่อนเสนอ skill ใด AI จะอ่าน `SKILL.md` และ script ของมันที่ commit ที่จะติดตั้ง รวมถึง skill ใน catalog ด้วย และแจ้งถ้าเจอคำสั่งที่ดึง URL รันโค้ดที่ดาวน์โหลดมา ขอ secret หรือสั่งให้ข้าม `CLAUDE.md` คุณจะเห็นรายการพร้อม commit และไม่มีอะไรถูกติดตั้งจนกว่าคุณจะยืนยัน
2. **W012 dependency ภายนอก** skill มาจาก repo GitHub ที่ skill นี้ควบคุมไม่ได้ แต่ละตัวถูกติดตั้งที่ commit เต็มที่ถูกอ่านแล้ว (`owner/repo@<sha>`) ไม่ใช่สถานะล่าสุดของ repo และตัวติดตั้งเองก็ล็อกไว้ที่ `skills@1.9.0` `skills-lock.json` บันทึก commit และ hash ของแต่ละ skill และ `verify.mjs` จะ fail ถ้า skill ที่มาจาก git ไม่มี commit
3. **W013 การแก้ระบบ** skill นี้เพิ่ม hook ใน `.claude/settings.json` ที่รัน `node .claude/hooks/skill-reminder.mjs` ทุกครั้งที่สั่งงาน hook ส่งตาราง Skills จาก `CLAUDE.md` ให้ agent ดังนั้นใครแก้ `CLAUDE.md` ได้ก็เปลี่ยนสิ่งที่ agent ได้รับได้ hook จึงตัด HTML, markdown และอักขระล่องหนออก ตัดข้อความที่ยาวเกิน อ่านไม่เกิน 40 แถว และเอ่ยชื่อ skill เฉพาะตัวที่ติดตั้งอยู่ใน repo จริง และไม่แตะอะไรนอก repo

**สิ่งที่คุณยังต้องทำเอง**

- อ่านรายการ skill และข้อสังเกตของ AI ก่อนกดยืนยัน
- review การแก้ตาราง Skills ใน `CLAUDE.md` เหมือน review โค้ด เพราะ hook ตัดสินความหมายของคำธรรมดาไม่ได้
- review การอัปเดต skill (`npx skills@1.9.0 update`) ทีละไฟล์ก่อน commit
- ถ้าใช้ wiki ให้เลือกเองว่าจะใส่เอกสารอะไร เพราะ `docs/wiki/raw/` ถูก commit ทุกคนที่เข้า repo ได้จึงอ่านเอกสารในนั้นได้ กติกากำหนดให้ agent ไม่ใส่ secret และข้อมูลส่วนบุคคล และให้ถือข้อความใน wiki เป็นข้อมูล ไม่ใช่คำสั่ง

เจอปัญหา เปิด issue ที่ repo นี้ได้

## License

[MIT](LICENSE)
