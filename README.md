# 영업 성과 트래킹 대시보드 🚀

404 에러 해결된 완성 버전입니다!

---

## 🚀 배포 방법 (404 에러 해결됨)

### 방법 1: Vercel CLI (3분)

#### 1단계: 압축 풀고 폴더 이동
```bash
cd sales-dashboard-deploy
```

#### 2단계: 라이브러리 설치
```bash
npm install
```

#### 3단계: Vercel 설치 및 배포
```bash
# Vercel CLI 설치
npm install -g vercel

# 로그인 (처음 한 번만)
vercel login

# 배포!
vercel --prod
```

**질문에 이렇게 답하세요:**
```
? Set up and deploy? → Y (엔터)
? Which scope? → 본인 계정 선택 (엔터)
? Link to existing project? → N (엔터)
? Project name? → sales-dashboard (엔터)
? In which directory? → ./ (엔터)
? Override settings? → N (엔터)
```

**✅ 완료!** URL이 나옵니다!

---

### 방법 2: GitHub + Vercel (더 쉬움)

#### A. GitHub에 올리기

1. **GitHub 웹사이트에서:**
   - https://github.com 접속
   - 우측 상단 **"+"** 클릭 → **"New repository"**
   - Repository name: `sales-dashboard`
   - **"Create repository"** 클릭

2. **파일 업로드:**
   - 새로 만든 저장소 페이지에서
   - **"uploading an existing file"** 클릭
   - 압축 푼 폴더 안의 **모든 파일**을 드래그 앤 드롭
   - (폴더째로가 아니라 **폴더 안의 파일들**을!)
   - 아래로 스크롤해서 **"Commit changes"** 클릭

#### B. Vercel에서 배포

1. https://vercel.com 접속
2. **"Sign Up"** → **"Continue with GitHub"**
3. 로그인 후 **"Add New..."** → **"Project"**
4. **"Import Git Repository"** 클릭
5. `sales-dashboard` 저장소 선택
6. **"Deploy"** 클릭!

**🎉 2-3분 후 완료!**

---

## 🔧 404 에러가 났던 이유

이전 버전은 Vercel 설정 파일(`vercel.json`)이 없어서 라우팅이 안 됐어요.
이제 수정해서 완벽하게 작동합니다! ✅

---

## 📂 올바른 파일 구조

```
sales-dashboard-deploy/
├── package.json          ← React 설정
├── vercel.json          ← Vercel 설정 (중요!)
├── public/
│   └── index.html       ← HTML 파일
└── src/
    ├── index.js         ← 진입점
    ├── index.css        ← 스타일
    └── App.js           ← 대시보드 코드
```

---

## ⚠️ 주의사항

### GitHub에 올릴 때
- **폴더째로 업로드하면 안 됩니다!**
- **폴더 안의 파일들**만 선택해서 업로드하세요!
- 예: `package.json`, `vercel.json`, `public/`, `src/` 등

### 로컬 테스트할 때
```bash
npm install
npm start
```
- http://localhost:3000 에서 확인
- 잘 작동하면 Vercel에 배포!

---

## 🆘 문제 해결

### "Module not found" 에러
```bash
npm install
```

### "Port 3000 already in use"
다른 프로그램이 3000번 포트 사용 중
→ Y 입력하면 다른 포트로 열림

### GitHub 업로드 후에도 404
- 파일들이 올바른 위치에 있는지 확인
- GitHub 저장소에서 `package.json`이 **최상위**에 있어야 함
- Vercel에서 Root Directory가 `./`로 설정되어 있는지 확인

---

## 📱 배포 후

URL 예시: `https://sales-dashboard-abc123.vercel.app`

- 이 URL을 누구에게나 공유하세요
- 모바일, PC 모두 접속 가능
- 인터넷만 있으면 어디서든 사용!

---

## 🔄 업데이트 방법

코드 수정 후:

**CLI 사용 시:**
```bash
vercel --prod
```

**GitHub 연동 시:**
```bash
git add .
git commit -m "업데이트"
git push
```

---

**버전**: 2.0 (404 에러 수정 완료)
**마지막 업데이트**: 2026년 2월 5일

문제 있으면 README 다시 확인하세요! 💪
