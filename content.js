// ✏️ 사이트의 글은 이 파일에서 수정하세요. (Edit this file to change the text.)
// ko = 한국어, en = English

const CONTENT = {
  name: { ko: "박예서", en: "Park Yeseo" },
  email: "pyest6174@naver.com",
  phone: "010-8255-4171", // 비우면("") 사이트에서 숨겨집니다.

  hero: {
    tag: { ko: "다방면의 스토리텔러", en: "A storyteller in many forms" },
    title: { ko: "안녕하세요,\n박예서 입니다.", en: "Hi, I'm\nPark Yeseo." },
    text: {
      ko: "영화, 광고, 다큐멘터리, AI 영상까지.\n이야기에 가장 잘 맞는 방법을 찾아 직접 실험합니다.",
      en: "Film, commercials, documentary and AI video.\nI experiment until each story finds the form that fits it.",
    },
    button: { ko: "작업 보기", en: "See my work" },
  },

  marquee: ["Film", "Commercial", "Documentary", "AI Video", "Music Video", "Art Film", "Production"],

  categories: {
    all: { ko: "전체", en: "All" },
    ai: { ko: "AI 영상", en: "AI Video" },
    commercial: { ko: "광고", en: "Commercial" },
    art: { ko: "아트 필름", en: "Art Film" },
    film: { ko: "영화", en: "Film" },
    interview: { ko: "다큐멘터리", en: "Documentary" },
  },

  // 영상을 추가하려면 { ... } 한 덩어리를 복사하세요.
  // youtube: 링크 뒷부분의 ID (youtu.be/여기)
  works: [
    {
      youtube: "tVW7xdurwW8", category: "film", year: "2023",
      title: { ko: "내가 엄마를 지켜줄게", en: "I'll Protect You, Mom" },
      badge: { ko: "제천국제음악영화제 상영", en: "Screened at JIMFF" },
      role: { ko: "각본 · 연출 · 편집", en: "Writer · Director · Editor" },
      desc: {
        ko: "제천국제음악영화제 'made in Jecheon' 부문에서 상영된 단편영화입니다. 강점인 음악 활용은 살리고 약점이던 스토리텔링은 분석해 보완했으며, 협업 과정에서의 소통 방식을 발전시켰습니다.",
        en: "A short film screened in the 'made in Jecheon' section of the Jecheon International Music & Film Festival. I built on my strength in using music, worked deliberately on my storytelling, and grew as a communicator on a collaborative set.",
      },
    },
    {
      youtube: "xg_R2s-jI_w", category: "ai", also: ["commercial"], year: "2025",
      title: { ko: "BMW 광고 공모전", en: "BMW Ad Competition" },
      role: { ko: "Midjourney · Veo 3 · Kling", en: "Midjourney · Veo 3 · Kling" },
      desc: {
        ko: "생성형 AI 툴로 제작한 광고입니다. 더 간결하고 효율적인 영상 제작 프로세스를 익히고, 기술과의 협업으로 콘텐츠가 어디까지 확장될 수 있는지 탐색했습니다.",
        en: "A commercial made with generative AI tools. It taught me a leaner, more efficient production process and let me explore how far content can stretch when made together with technology.",
      },
    },
    {
      youtube: "ncNW_j-kKRQ", category: "ai", also: ["commercial"], year: "2025",
      title: { ko: "고혼진 영상 공모전", en: "Gohonjin Video Competition" },
      role: { ko: "Midjourney · Higgsfield", en: "Midjourney · Higgsfield" },
      desc: {
        ko: "AI 영상에서 모델의 일관성을 유지하는 데 도전한 작업입니다. 생성에 앞서 기획과 사전 준비를 설계하며 AI 제작에 필요한 프리프로덕션을 이해하고 실습했습니다.",
        en: "An experiment in keeping a model consistent across AI-generated shots. Planning everything before generating gave me hands-on understanding of pre-production for AI work.",
      },
    },
    {
      youtube: "gda0eYHRV0o", category: "commercial", year: "",
      title: { ko: "풀무원 〈Don't Eat Farm〉", en: "Pulmuone — Don't Eat Farm" },
      role: { ko: "기획 · 연출 · 편집 · 애니메이션 · 성우", en: "Concept · Director · Editor · Animation · Voice" },
      desc: {
        ko: "스톱모션 기법으로 새로운 영상 표현을 시도한 광고입니다. 광고의 목적을 분명히 하고 메시지가 명확하게 전달되는 구성에 집중했습니다.",
        en: "A stop-motion commercial that let me try a new visual language, while keeping the ad's purpose sharp and its message unmistakable.",
      },
    },
    {
      youtube: "IWFmwEmBbMk", category: "commercial", year: "",
      title: { ko: "노담 캠페인 〈입으로 구름을 만들어 봐〉", en: "No Smoking — Make a Cloud with Your Mouth" },
      role: { ko: "기획 · 연출 · 편집 · 사운드", en: "Concept · Director · Editor · Sound" },
      desc: {
        ko: "29초라는 제한된 시간 안에 의도를 정확히 전달하기 위해 구성과 사운드를 압축한 금연 캠페인 영상으로, 29초 광고 공모전 출품작입니다.",
        en: "An anti-smoking spot where structure and sound are distilled to land a clear idea in just 29 seconds. Entered in a 29-second ad competition.",
      },
    },
    {
      youtube: "3j9VjdlNMFI", category: "commercial", also: ["ai"], year: "",
      title: { ko: "아이허브 〈기다림은 짧게, 건강은 오래〉", en: "iHerb — Short Wait, Long Health" },
      role: { ko: "", en: "" },
      desc: {
        ko: "'기다림은 짧게, 건강은 오래'라는 메시지를 담은 아이허브 광고입니다.",
        en: "A commercial for iHerb built around the line “Short wait, long health.”",
      },
    },
    {
      youtube: "htsSL2bWgAI", category: "art", year: "2023",
      title: { ko: "물고기 & 막내 & 물 만난 물고기", en: "Fish & The Youngest — Music Video" },
      role: { ko: "각본 · 연출 · 편집 · 색보정", en: "Writer · Director · Editor · Colorist" },
      desc: {
        ko: "세 곡을 엮어 두 인물의 하나의 이야기로 풀어낸 첫 뮤직비디오입니다. 다양한 표현 기법을 고민하며 이미지의 폭을 넓히는 데 도전했습니다.",
        en: "My first music video: three songs woven into a single story about two characters, and a push to widen my range of visual techniques.",
      },
    },
    {
      youtube: "GW5oPNZBHVo", category: "art", year: "2021",
      title: { ko: "제가 책임지겠습니다", en: "I'll Take Responsibility" },
      role: { ko: "기획 · 연출 · 편집", en: "Concept · Director · Editor" },
      desc: {
        ko: "촬영 영상 없이 사진의 배열만으로 완성한 작품입니다. 정지된 이미지를 역동적으로 보이게 하는 편집 기법을 연구했습니다.",
        en: "A film built entirely from still photographs, exploring editing techniques that make frozen images feel alive.",
      },
    },
    {
      youtube: "X6KcWCuwCaw", category: "art", year: "2020",
      title: { ko: "물 만난 물고기", en: "A Fish in Water" },
      role: { ko: "기획 · 연출 · 편집 · 출연", en: "Concept · Director · Editor · Performer" },
      desc: {
        ko: "기존의 노래를 모티브로, 그 노래에 답장하는 편지 형식으로 만든 영상입니다. 몽환적인 분위기를 유지하면서 결말까지 지루하지 않은 흐름을 설계했습니다.",
        en: "A video letter written in reply to an existing song, designed to hold a dreamlike mood and keep its momentum through to the ending.",
      },
    },
    {
      youtube: "L8S30qR6Rs0", category: "film", year: "2020",
      title: { ko: "스물에게", en: "To Twenty" },
      role: { ko: "각본 · 연출 · 편집", en: "Writer · Director · Editor" },
      desc: {
        ko: "처음으로 연출한 단편영화로, 우바미디어네트워크에서 제작했습니다. 이미지와 스토리텔링이 어떻게 맞물리는지 깊이 고민한 출발점이 되었습니다.",
        en: "My first short film, produced by Uba Media Network. It was the starting point for thinking seriously about how images and storytelling work together.",
      },
    },
    {
      youtube: "LYZ6h0D4kIE", category: "interview", year: "2026",
      title: { ko: "The Ideal Idol", en: "The Ideal Idol" },
      badge: [
        { ko: "DMZ 국제다큐멘터리영화제 프로덕션 단편 피칭 우수상", en: "Excellence Award, Short Film Pitch, DMZ International Documentary Film Festival" },
        { ko: "2026 콘텐츠 창의인재동반사업 선정", en: "Selected for the 2026 Content Creative Talent Mentorship Program" },
      ],
      role: { ko: "", en: "" },
      desc: {
        ko: "다큐멘터리 작품입니다. DMZ 국제다큐멘터리영화제 프로덕션 단편 피칭에서 우수상을 받았습니다. 2026년 콘텐츠 창의인재동반사업에 선정되었습니다.",
        en: "A documentary. It won an Excellence Award in the short film pitch at the DMZ International Documentary Film Festival. It was selected for the 2026 Content Creative Talent Mentorship Program.",
      },
    },
  ],

  // 타임라인에는 이 항목들 + 아래 경력 + 연도(year)가 적힌 작품이 연도순으로 나옵니다.
  milestones: [
    { date: "2021", title: { ko: "중앙대학교 영화학과 입학", en: "Entered the Department of Film, Chung-Ang University" } },
  ],

  experience: [
    {
      date: "2026.11", company: "NeedAFixer",
      title: { ko: "삼성 Voices of Galaxy", en: "Samsung Voices of Galaxy" },
      role: { ko: "프로덕션 어시스턴트", en: "Production Assistant" },
      points: { ko: [], en: [] },
    },
    {
      date: "2026.11", company: "Compass Production",
      title: { ko: "Coach", en: "Coach" },
      role: { ko: "통역 프로덕션 어시스턴트 (Sean, Pink 담당)", en: "Translation Production Assistant for Sean and Pink" },
      points: { ko: [], en: [] },
    },
    {
      date: "2026.10", company: "NeedAFixer",
      title: { ko: "GetYourGuide 홍보영상 (서울)", en: "GetYourGuide Promo (Seoul)" },
      role: { ko: "PD", en: "Producer (PD)" },
      points: { ko: [], en: [] },
    },
    {
      date: "2025.04 – 2025.06", company: "Need A Fixer Production",
      title: { ko: "BBC 〈Great Railway Journeys〉", en: "BBC — Great Railway Journeys" },
      role: { ko: "프로젝트 매니저", en: "Project Manager" },
      points: {
        ko: [
          "약 34곳의 촬영 로케이션 섭외 및 담당자 협의",
          "촬영지별 인터뷰이 발굴·섭외, 사전 준비와 안내",
          "휴일을 포함한 제작 여건을 고려해 촬영 일정 수립·조율 및 촬영 진행",
          "영국 제작진과 주간 미팅, 공유 드라이브 기반 데이터 허브를 구축해 비대면 협업의 오해 최소화",
        ],
        en: [
          "Secured around 34 filming locations and coordinated with each contact",
          "Found, booked and briefed interviewees at every location",
          "Built and managed the shoot schedule around holidays, and supported filming",
          "Met weekly with the UK team and built a shared-drive data hub to prevent remote miscommunication",
        ],
      },
    },
    {
      date: "2023.06 – 2024.06", company: "중앙대학교 · Chung-Ang University",
      title: { ko: "Global Ambassador", en: "Global Ambassador" },
      role: { ko: "International Summer & Winter Program Staff (2023.01, 2023.08)", en: "International Summer & Winter Program Staff (Jan & Aug 2023)" },
      points: {
        ko: [
          "홍보 영상의 필요성을 국제처에 설득해 예산을 확보하고 공식 홍보 영상 공동 제작",
          "외국인 학생 참여형 숏폼 콘텐츠 제작 및 SNS 활성화",
          "교환학생의 한국 생활 적응 지원과 커뮤니티 운영",
          "외국인 학생 프로그램 운영을 통해 글로벌 커뮤니케이션 역량 강화",
        ],
        en: [
          "Persuaded the international office to fund an official promo video, then co-produced it",
          "Made short-form content featuring international students to grow social channels",
          "Helped exchange students settle into life in Korea and ran their community",
          "Strengthened cross-cultural communication by running international programs",
        ],
      },
    },
  ],

  // 현장 참여 (다른 작품에 스태프로 참여)
  crew: [
    {
      date: "2021", title: { ko: "〈숨〉", en: "Breath" }, role: { ko: "연출부", en: "Directing team" },
      notes: {
        ko: ["2021 울산국제영화제 영화 제작지원 사업 공모작", "2022 충무로영화제 단편경쟁 부문 선정", "제17회 파리한국영화제 STRANGECUT 섹션 선정"],
        en: ["Ulsan International Film Festival 2021, production support program", "Short Film Competition, Chungmuro Film Festival 2022", "STRANGECUT section, 17th Korean Film Festival in Paris"],
      },
    },
    {
      date: "2021", title: { ko: "〈드림캐슬〉", en: "Dream Castle" }, role: { ko: "조명부", en: "Lighting team" },
      notes: { ko: ["중앙대 첨단영상대학원 제작"], en: ["Produced by Chung-Ang University's Graduate School of Advanced Imaging Science"] },
    },
    {
      date: "2021", title: { ko: "〈안녕하십니까? 오카피입니다〉", en: "Hello, I'm Okapi" }, role: { ko: "스크립터", en: "Script supervisor" },
      notes: {
        ko: ["전라남도네트워크허브 제작지원작", "전국영상미디어센터협의회 지역영화 제작지원작"],
        en: ["Supported by the Jeollanam-do Network Hub", "Regional film support, Korea Council of Media Centers"],
      },
    },
    {
      date: "2021", title: { ko: "〈스마일〉", en: "Smile" }, role: { ko: "촬영감독", en: "Cinematographer" },
      notes: { ko: ["제14회 서울영등포국제초단편영화제 국내경쟁작"], en: ["Korean Competition, 14th Seoul International Extreme-Short Image & Film Festival"] },
    },
    {
      date: "2022", title: { ko: "〈민트초코를 좋아해〉", en: "I Like Mint Chocolate" }, role: { ko: "조명부", en: "Lighting team" },
      notes: { ko: ["중앙대학교 졸업영화"], en: ["Chung-Ang University graduation film"] },
    },
    {
      date: "2022", title: { ko: "〈엄마 극혐〉", en: "Ugh, Mom" }, role: { ko: "촬영부", en: "Camera team" },
      notes: { ko: ["영화진흥위원회 지원작"], en: ["Supported by the Korean Film Council"] },
    },
  ],

  // 대외활동
  activities: [
    { date: "2021 –", title: { ko: "종근당고촌재단 고촌학사 장학생", en: "Scholar, Kochon Hall (Chong Kun Dang Kochon Foundation)" } },
    { date: "2022 –", title: { ko: "일주학술문화재단 30기 장학생 및 멘토링", en: "30th scholar and mentee, Ilju Academy & Culture Foundation" } },
    { date: "2023.01 – 07", title: { ko: "일주학술문화재단 8기 기자단", en: "8th press corps, Ilju Academy & Culture Foundation" } },
    { date: "2023.10 – 12", title: { ko: "DMOS NYC 어학원 Ambassador 1기", en: "1st Ambassador, DMOS NYC language school" } },
    { date: "2024.04 – 07", title: { ko: "아이캠펑 문화체험단 18기", en: "18th culture experience group, iCampung" } },
    { date: "2025.05 – 12", title: { ko: "한국문화진흥원 문화PD 23기", en: "23rd Culture PD, Korea Culture Information Service" } },
    { date: "2025.06", title: { ko: "DMZ Peace Train 아티스트 의사소통 전달 봉사자", en: "Volunteer artist liaison, DMZ Peace Train" }, notes: { ko: ["Ko Shin Moon (프랑스)"], en: ["Ko Shin Moon (France)"] } },
    { date: "2026.06", title: { ko: "DMZ Peace Train 아티스트 의사소통 전달 봉사자", en: "Volunteer artist liaison, DMZ Peace Train" }, notes: { ko: ["Deadletter (영국)"], en: ["Deadletter (UK)"] } },
  ],

  about: {
    title: { ko: "새로운 방식을\n겁내지 않습니다.", en: "I'm not afraid\nto try it a new way." },
    text: {
      ko: [
        // \n = 줄바꿈
        "중앙대학교 영화학과에서 이야기를 발견하고\n시각적으로 풀어내는 법을 배웠습니다.\n영화에서 출발해 광고, 뮤직비디오, 다큐멘터리 등\n다양한 영상 프로젝트를 경험하며 장르와 형식에 구애받지 않고\n각 프로젝트에 맞는 이야기를 만들어 왔습니다.",
        "익숙한 방식에 머무르기보다 새로운 가능성을 탐색합니다.\n사진을 조합해 영상을 만들고, 스톱모션과 AI 기반 영상 제작을 시도하는 등\n매체와 기술의 경계를 넘나들며 표현의 새로운 방법을 실험합니다.",
        "좋은 결과물은 좋은 협업에서 시작된다고 믿습니다.\n다양한 제작 환경과 해외 제작진과의 협업 경험을 바탕으로,\n아이디어와 정보를 명확하게 공유하고 일정과 과정을 세심하게 조율합니다.\n서로 다른 관점을 하나의 결과물로 연결하는 데 강점이 있습니다.",
      ],
      en: [
        "At Chung-Ang University's Department of Film, I learned to find stories and tell them visually. Starting from film, I've worked on commercials, music videos, documentaries and more, shaping each story to fit its project rather than a genre or format.",
        "I'd rather explore new possibilities than stay with what's familiar. I've built films out of photographs, tried stop-motion and AI-based production, and keep experimenting across media and technology.",
        "I believe good work starts with good collaboration. Drawing on varied productions and work with overseas crews, I share ideas and information clearly and coordinate schedules with care. I'm good at bringing different points of view together into one result.",
      ],
    },
    facts: [
      { label: { ko: "생년월일", en: "Born" }, value: { ko: "2001.04.04", en: "April 4, 2001" } },
      { label: { ko: "전공", en: "Studied" }, value: { ko: "중앙대학교 영화학과", en: "Film, Chung-Ang University" } },
    ],
  },

  skills: {
    // level: 꽃 3개 중 채워지는 개수
    software: [
      { name: "Adobe Photoshop", level: 2 },
      { name: "Adobe Lightroom", level: 3 },
      { name: "Adobe Premiere", level: 2 },
      { name: "DaVinci Resolve", level: 2 },
    ],
    titles: {
      tools: { ko: "TOOLS", en: "TOOLS" },
      software: { ko: "EDITING & DESIGN", en: "EDITING & DESIGN" },
      ai: { ko: "AI", en: "AI" },
      abilities: { ko: "ABILITIES", en: "ABILITIES" },
    },
    ai: { ko: ["Claude 바이브 코딩", "Seedance", "Midjourney", "Veo 3", "Kling", "Higgsfield"], en: ["Claude vibe coding", "Seedance", "Midjourney", "Veo 3", "Kling", "Higgsfield"] },
    // 역량 (오른쪽 칸)
    groups: [
      {
        label: { ko: "CREATIVE", en: "CREATIVE" },
        icons: ["bulb", "pen", "clap", "camera", "scissors", "palette", "note", "frames"], // icons.js 의 이름, items 와 같은 순서
        items: { ko: ["기획", "각본", "연출", "촬영", "편집", "색보정", "사운드", "스톱모션"], en: ["Concept", "Writing", "Directing", "Camera", "Editing", "Color", "Sound", "Stop-motion"] },
      },
      {
        label: { ko: "PRODUCTION", en: "PRODUCTION" },
        icons: ["calendar", "pin", "person", "globe", "chat"],
        items: { ko: ["일정 관리", "로케이션 섭외", "캐스팅", "해외 제작진 협업", "통역"], en: ["Scheduling", "Location scouting", "Casting", "International crews", "Translation"] },
      },
      {
        label: { ko: "LANGUAGE", en: "LANGUAGE" },
        icons: ["ko", "en"],
        items: { ko: ["한국어", "영어"], en: ["Korean", "English"] },
      },
    ],
  },

  // 첫 화면 왼쪽에 보이는 참여 프로덕션
  credits: ["BBC", "SAMSUNG", "COACH", "GETYOURGUIDE"],

  traits: [
    { ko: "Cinematic", en: "Cinematic" },
    { ko: "Experimental", en: "Experimental" },
    { ko: "Collaborative", en: "Collaborative" },
  ],

  ui: {
    creditsTitle: { ko: "함께한 클라이언트", en: "Clients I've worked with" },
    gravity: { ko: "무중력", en: "Zero gravity" },
    hint: { ko: "scroll or drag it ;)", en: "scroll or drag it ;)" },
    index: { ko: "전체 작업", en: "All works" },
    prev: { ko: "이전", en: "Prev" },
    next: { ko: "다음", en: "Next" },
    copy: { ko: "이메일 복사", en: "Copy email" },
    copied: { ko: "복사됐어요!", en: "Copied!" },
    play: { ko: "재생", en: "Play" },
    photo: { ko: "사진을 눌러보세요", en: "Tap the photo" },
    toWorks: { ko: "So, what did she do?", en: "So, what did she do?" },
    crew: { ko: "현장 참여", en: "On set" },
    activities: { ko: "대외활동", en: "Activities" },
  },

  labels: {
    skills: { ko: "SKILL", en: "SKILL" },
    work: { ko: "WORKS", en: "WORKS" },
    experience: { ko: "CAREER", en: "CAREER" },
    about: { ko: "ABOUT", en: "ABOUT" },
    contact: { ko: "CONTACT", en: "CONTACT" },
    contactTitle: { ko: "For the Next\nCreative", en: "For the Next\nCreative" },
    close: { ko: "닫기", en: "Close" },
  },
};
