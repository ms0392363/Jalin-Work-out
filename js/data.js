window.JalinApp = window.JalinApp || {};

window.JalinApp.DATA = {
  profile: {
    name: '居家科學康復重訓計畫',
    age: 46,
    heightCm: 151,
    weightKg: 46,
    bmi: 20.2,
    maxHr: 174,
    zone2Bpm: '105–122 bpm',
    proteinTarget: '55–74g / 天',
    sessionDuration: '約 60 分鐘 / 次（含訓前10分＋主訓40分＋訓後10分）',
    equipment: [
      '1kg 啞鈴 × 2',
      '15kg 彈力帶 × 1',
      '瑜珈墊 × 1',
      '普通穩固椅子 × 1'
    ],
    principles: [
      {
        title: 'David Miao 呼吸順序與 360° 腹內壓（IAP）',
        detail: '先建立橫膈膜下降與肋骨對齊骨盆的「天然內護腰」，吸氣時前後左右 360° 擴張，發力吐氣時保持骨盆底肌微上提與核心剛性，絕不用憋氣硬撐或盲目收小腹代償。'
      },
      {
        title: '保加利亞分腿蹲（BSS）黃金單腳抗骨鬆動作',
        detail: '肌電圖（sEMG）實證對臀大肌、股四頭肌與臀中肌激活高於傳統雙腳深蹲。搭配 151cm 專屬椅高微調與身體前傾 25°，把力量精準引導到臀部而不磨損膝蓋與盆底肌。'
      },
      {
        title: '護骨與抗肌少阻力處方（WHO / ACSM / LIFTMOR）',
        detail: '每週 3 天非連續日漸進負重訓練，搭配每週 90–120 分鐘低衝擊 Zone 2 有氧與輕度足跟衝擊（Heel Drops），有效維持骨質密度與基礎代謝。'
      }
    ]
  },

  weeklySchedule: [
    { day: '週一', type: 'strength', workoutId: 'day1', title: '重訓 A｜臀腿主導＋保加利亞分腿蹲', meta: '60 分鐘・下肢與推拉基礎' },
    { day: '週二', type: 'cardio', workoutId: null, title: 'Zone 2 有氧｜居家超慢跑（可調步頻）', meta: '30–40 分鐘・心率 105–122' },
    { day: '週三', type: 'strength', workoutId: 'day2', title: '重訓 B｜美背肩袖＋抗旋轉核心', meta: '60 分鐘・改善圓肩與腰痛' },
    { day: '週四', type: 'cardio', workoutId: null, title: 'Zone 2 有氧｜戶外快走或踏步', meta: '30–40 分鐘・輕鬆可對話' },
    { day: '週五', type: 'strength', workoutId: 'day3', title: '重訓 C｜全身整合＋彈力帶分腿蹲', meta: '60 分鐘・單腳進階負重' },
    { day: '週六', type: 'cardio', workoutId: null, title: '輕鬆有氧＋全身伸展放鬆', meta: '25–30 分鐘・促進循環代謝' },
    { day: '週日', type: 'rest', workoutId: null, title: '主動修復日｜360° 呼吸與睡眠修復', meta: '10 分鐘・副交感神經重啟' }
  ],

  exercises: {
    /* ==================== 訓前熱身 (10 分鐘) ==================== */
    wu_breath: {
      id: 'wu_breath',
      phase: 'warmup',
      name: '360° 仰臥橫膈膜呼吸與腹內壓建立',
      enName: '90/90 Supine Diaphragmatic Breathing & IAP',
      equipment: ['瑜珈墊', '普通椅子'],
      durationLabel: '2 分鐘・8–10 次深呼吸',
      sets: 1,
      reps: '8–10 次呼吸',
      restSec: 0,
      tempo: '4秒吸 - 1秒穩壓 - 6秒吐',
      anim: 'breathing360',
      youtubeId: 'WfmdKqA5Up8',
      youtubeTitle: 'David Miao | 膈肌：正確呼吸的關鍵！',
      youtubeChannel: 'David Miao | 金剛熊說康復',
      youtubeDuration: '03:38',
      bonusVideos: [
        { id: 'WfmdKqA5Up8', label: 'David Miao 膈肌關鍵', title: '膈肌：正確呼吸的關鍵！', channel: 'David Miao | 金剛熊說康復', duration: '03:38' },
        { id: 'cGCjqeXDqNk', label: '90/90 躺姿實作示範', title: '【練健康動作資料庫EP20】90 90躺姿呼吸', channel: '練健康 LKK Wellness', duration: '01:07' },
        { id: 'QagVXGz0i1Y', label: 'David Miao 呼吸順序', title: '別踩坑！呼吸訓練順序超重要！', channel: 'David Miao | 金剛熊說康復', duration: '03:22' }
      ],
      breathing: '雙腳小腿輕放椅面呈 90/90。用鼻子緩慢吸氣 4 秒，感受肋骨下緣向前後左右 360° 擴張、腰後貼平墊子（不要聳肩吸氣）；停頓 1 秒感受腹腔充氣如氣囊；噘嘴慢吐氣 6 秒，讓肋骨柔和下沉對齊骨盆，不要用力死命吸小腹。',
      rehabNote: 'David Miao 核心基礎：重訓前先「關掉胸肩代償、喚醒橫膈膜」，就能避免後面深蹲與分腿蹲時把壓力全丟給腰椎與頸椎。',
      scienceNote: '啟動腹橫肌與骨盆底肌協同收縮，建立脊椎穩定所需的腹內壓（IAP）。',
      steps: [
        '仰臥瑜珈墊，小腿輕放椅面，膝蓋與髖關節約呈 90°。',
        '一手輕放胸口、一手輕放側腹，確保吸氣時胸口不向上抬。',
        '鼻吸 4 秒讓手掌被腰腹前後左右向外撐開，再緩慢吐氣 6 秒。'
      ]
    },

    wu_catcow: {
      id: 'wu_catcow',
      phase: 'warmup',
      name: '四足跪姿貓牛式（脊椎分節活動）',
      enName: 'Quadruped Cat-Cow Spinal Mobilization',
      equipment: ['瑜珈墊'],
      durationLabel: '2 分鐘・10 次流暢循環',
      sets: 1,
      reps: '10 次',
      restSec: 0,
      tempo: '3秒吸 - 3秒吐',
      anim: 'catCow',
      youtubeId: 'nGFe2xwdTB8',
      youtubeTitle: '瑜珈--貓牛式 Cat Cow Pose（喚醒深層核心與脊椎）',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '04:01',
      bonusVideos: [],
      breathing: '吸氣時骨盆前傾、胸口溫柔向前延伸看斜前方（不折腰椎）；吐氣時由尾椎發起，一節一節把上背推向天花板，感受雙手推地、前鋸肌喚醒與肋骨內收。',
      rehabNote: '重點在推動「僵硬的胸椎段」，而非只凹折原本就容易代償的腰椎。',
      scienceNote: '提升脊柱關節液滑動與胸腰筋膜彈性，為負重訓練準備中立位感知。',
      steps: [
        '手腕對齊肩膀正下方、膝蓋對齊髖關節正下方。',
        '吸氣延伸胸椎，肩胛骨微微向後下方滑動。',
        '吐氣雙手推墊拱起上背，下巴微收看向肚臍方向。'
      ]
    },

    wu_openbook: {
      id: 'wu_openbook',
      phase: 'warmup',
      name: '側臥開書式胸椎旋轉',
      enName: 'Side-Lying Thoracic Open Book',
      equipment: ['瑜珈墊'],
      durationLabel: '3 分鐘・每側 8 次',
      sets: 1,
      reps: '每側 8 次',
      restSec: 0,
      tempo: '吸氣展開 - 吐氣停留加深',
      anim: 'openBook',
      youtubeId: 'jsT-2YctIZg',
      youtubeTitle: '側躺脊椎旋轉（翻書）基礎教學',
      youtubeChannel: '練健康 LKK Wellness',
      youtubeDuration: '01:27',
      bonusVideos: [
        { id: 'jsT-2YctIZg', label: '開書式標準動作示範', title: '側躺脊椎旋轉（翻書）', channel: '練健康 LKK Wellness', duration: '01:27' },
        { id: 'zTUVItqO3aY', label: 'David Miao 解放胸椎', title: '背僵硬，呼吸淺？一招解放胸椎！', channel: 'David Miao | 金剛熊說康復', duration: '29:47' }
      ],
      breathing: '預備先鼻吸氣；展開胸口翻開手臂時，做一次深長的「口吐氣」幫助肋間肌放鬆，讓胸椎安全轉動更大角度；停留深吸氣一次再收回。',
      rehabNote: 'David Miao 指出胸椎僵硬會直接限制橫膈膜與肩胛骨活動；解開胸椎旋轉，肩推與划船才不會靠脖子硬撐。',
      scienceNote: '胸椎旋轉活動度（≥45°）能顯著降低上肢推拉動作的肩峰夾擠風險。',
      steps: [
        '側躺屈膝 90°，上方膝蓋壓在瑜珈墊或抱枕上固定骨盆不翻轉。',
        '雙手往前合十，上方手臂如翻書般劃過半圓向後打開。',
        '視線追隨指尖，膝蓋始終貼地固定，感受胸廓轉開。'
      ]
    },

    wu_hinge: {
      id: 'wu_hinge',
      phase: 'warmup',
      name: '站姿髖鉸鏈喚醒＋提踵護骨輕落',
      enName: 'Standing Hip Hinge & Bone-Loading Heel Drops',
      equipment: ['徒手（可扶椅背）'],
      durationLabel: '3 分鐘・髖鉸鏈 10 次 ＋ 提踵輕落 15 次',
      sets: 1,
      reps: '10 次 ＋ 15 次',
      restSec: 0,
      tempo: '控制屈髖・輕快落跟',
      anim: 'hipHingeHeelDrop',
      youtubeId: 'cEm-5vG0c74',
      youtubeTitle: '屈髖練習｜善用髖關節才不傷腰！',
      youtubeChannel: '身體智慧 鄭雲龍',
      youtubeDuration: '05:53',
      bonusVideos: [],
      breathing: '髖鉸鏈：吸氣時維持腹壓、將屁股水平往後推；吐氣時臀部夾緊站直。提踵輕落：吸氣墊起腳尖，吐氣微震動般輕落腳跟（不鎖死膝蓋）。',
      rehabNote: '先學會用「髖關節折疊」而非「彎腰」，保加利亞分腿蹲的前傾角度才會精準落在臀肌上。',
      scienceNote: '居家護骨處方：溫和的腳跟落地地面反作用力可刺激髖部與股骨頸成骨細胞活性。',
      steps: [
        '雙腳與髖同寬，雙手插腰或輕撫大腿前側，膝微彎鎖定角度。',
        '吸氣把臀部往後牆推，背部保持平直直到大腿後側微緊繃，吐氣起身。',
        '接續做 15 次提踵後腳跟輕快落地（膝蓋保持微彈性不鎖死）。'
      ]
    },

    /* ==================== Day 1 主訓練 (40 分鐘) ==================== */
    ex_bss_glute: {
      id: 'ex_bss_glute',
      phase: 'main',
      featured: true,
      name: '⭐ 保加利亞分腿蹲（臀部主導前傾版）',
      enName: 'Bulgarian Split Squat — Glute & Rehab Focus',
      equipment: ['普通穩固椅子（靠牆）', '可選：1kg 啞鈴 × 2'],
      durationLabel: '約 10 分鐘',
      sets: 3,
      reps: '每側 8–10 下',
      restSec: 90,
      tempo: '3秒吸下放 - 1秒穩壓 - 2秒吐起',
      anim: 'bulgarianSplitSquat',
      youtubeId: 'W5KcWastJK0',
      youtubeTitle: '保加利亞分腿蹲 基礎進階全教學！一張椅子練臀腿比深蹲更高效',
      youtubeChannel: '早安健康',
      youtubeDuration: '04:23',
      bonusVideos: [
        { id: 'W5KcWastJK0', label: '椅子教學全解析', title: '保加利亞分腿蹲 基礎進階全教學', channel: '早安健康', duration: '04:23' },
        { id: 'PtMMcIHfJXY', label: '2技巧讓臀部超有感', title: '後腳抬高蹲總是痠錯地方？善用兩個設定技巧臀部馬上有感！', channel: '林勁瑋 x 大腦優先教練學院', duration: '06:48' },
        { id: 'HPfpii2-4ro', label: '避開3大錯誤', title: '練臀必看的保加利亞分腿蹲大解析：三種常見錯誤姿勢', channel: '女力健身 Nuli App', duration: '05:25' },
        { id: 'xJ16U1Ymqlg', label: 'David Miao 盆底肌保護', title: '一個扎心的真相：其實臀腿訓練，最容易把盆底肌功能練壞', channel: 'David Miao | 金剛熊說康復', duration: '20:22' }
      ],
      breathing: '【離心吸氣下放】站穩後鼻吸 3 秒撐開 360° 腹壓，帶動身體前傾約 25° 同時屈髖下蹲；【底部停頓 1 秒】保持腹壓、絕不憋氣向下推擠骨盆底；【向心吐氣蹬起】前腳腳跟與全腳掌踩實地板，口吐氣同時想像骨盆底肌微上提、臀部發力推回起始位。',
      rehabNote: '【151cm 專屬椅高調校】普通餐椅常高於小腿膝窩，請把椅子靠牆放穩，後腳「腳尖／前腳掌輕點椅緣」而非整個腳背死壓，並把前腳稍微往前多踩半步，下蹲時軀幹微前傾 25°、骨盆保持水平不歪斜，可大幅釋放腰椎與大腿前側緊繃！第 1–2 週徒手或單手扶牆做，第 3 週起雙手各持 1kg 啞鈴。',
      scienceNote: '多篇 sEMG 研究證實，後腳抬高分腿蹲（RFESS）配合約 25°–30° 軀幹前傾，能將臀大肌與臀中肌激活提升至高於傳統槓鈴深蹲的水準，同時單腳負荷減少雙側脊柱壓迫。',
      steps: [
        '椅子靠牆防滑。先坐椅緣伸直一腿，腳跟落地位置就是前腳站距；站起後將後腳腳尖輕放椅面。',
        '核心建立 360° 呼吸張力，軀幹保持直背前傾約 25°，前腳膝蓋對準第二、三腳趾方向。',
        '鼻吸 3 秒慢慢往下坐（後膝朝地板、重心 80% 在前腳），停頓 1 秒後口吐氣用前腳臀部推起。'
      ]
    },

    ex_deadbug: {
      id: 'ex_deadbug',
      phase: 'main',
      name: '仰臥死蟲式（可持 1kg 啞鈴進階）',
      enName: 'Dead Bug Core & Diaphragm Integration',
      equipment: ['瑜珈墊', '可選：1kg 啞鈴 × 2'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '交替 10–12 下',
      restSec: 60,
      tempo: '3秒吐伸展 - 1秒停 - 2秒吸回',
      anim: 'deadBug',
      youtubeId: 'xZhwA0lgIs8',
      youtubeTitle: '核心訓練：「死蟲式 Deadbug」物理治療師教學',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '03:51',
      bonusVideos: [
        { id: 'xZhwA0lgIs8', label: '物理治療師標準版', title: '核心訓練：「死蟲式deadbug」', channel: '全人物理治療所', duration: '03:51' },
        { id: 'jQrXmr8s8-Y', label: '避免下背痠痛技巧', title: '居家練腹肌必看的死蟲式教學！如何避免下背痠痛？', channel: '女力健身 Nuli App', duration: '01:58' }
      ],
      breathing: '預備先 360° 鼻吸氣讓腰後輕貼墊面；「對側手腳往外延伸」時配合長長口吐氣 3 秒，把肋骨往下拉向骨盆，鎖住腰椎不拱起；吸氣時保持控制慢慢收回。',
      rehabNote: 'David Miao 核心黃金練習：只要感覺腰後離開墊子出現空隙，代表手腳放得太低、改由腰肌代償，請縮小伸展幅度（腳抬高一點）確保 100% 腹壓穩定。',
      scienceNote: '閉鎖鏈抗伸展（Anti-Extension）核心控制動作，對腹橫肌激活高且腰椎剪切力極低。',
      steps: [
        '仰臥抬起雙腿呈 90/90（桌面姿），雙手舉向天花板（進階可輕握 1kg 啞鈴）。',
        '吸氣把後腰輕貼墊子，吐氣時緩慢伸出右腳與左手（距離地面約 20–30 公分即可）。',
        '保持肋骨不下翻、腰不離墊，吸氣收回再換左腳右手。'
      ]
    },

    ex_band_facepull: {
      id: 'ex_band_facepull',
      phase: 'main',
      name: '15kg 彈力帶面拉',
      enName: 'Resistance Band Face Pull',
      equipment: ['15kg 彈力帶', '穩固門把／固定點'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '12–15 下',
      restSec: 60,
      tempo: '2秒吐拉外旋 - 1秒夾背 - 3秒吸慢回',
      anim: 'bandFacePull',
      youtubeId: 'G_b2kOZUOCc',
      youtubeTitle: '彈力帶、TRX 臉拉（Face pull）：肩膀外旋練習',
      youtubeChannel: 'Coach Hank 肌力體能訓練',
      youtubeDuration: '01:47',
      bonusVideos: [
        { id: 'G_b2kOZUOCc', label: 'Coach Hank 彈力帶面拉', title: '彈力帶、TRX 臉拉（Face pull）', channel: 'Coach Hank 肌力體能訓練', duration: '01:47' },
        { id: 'PFHBbjGErfA', label: '臉拉完整動作解析', title: '臉拉你做對了嗎？｜Face Pull 完整教學', channel: 'Kun阿錕', duration: '06:22' },
        { id: '5FR58WVC0po', label: '1分鐘學會面拉', title: '1分鐘學會「臉拉」動作重點', channel: '女力健身 Nuli App', duration: '01:00' },
        { id: '1s-0WtJMsu8', label: '物理治療師示範', title: 'Banded Face-pull', channel: 'Movement Physio', duration: '00:26' }
      ],
      breathing: '站穩後先鼻吸 360° 穩定肋骨與骨盆（避免身體後仰代償）；口吐氣將彈力帶拉向眉毛與雙耳兩側，同時做出「雙手向外翻如舉雙手投降」的肩外旋動作，頂峰停留 1 秒擠壓後肩與中下斜方肌；鼻吸 3 秒有控制地慢慢放回。',
      rehabNote: '將 15kg 彈力帶固定在「約與臉部或上胸同高」的門把／穩固柱上（若阻力偏重可微前踏半步或抓寬一點）。David Miao 核心原則：面拉全程下肋骨內收、肩膀下沉遠離耳朵，絕不用腰椎後折或聳肩借力！',
      scienceNote: '全球肩關節康復公認的護肩神動作，同步強化後三角肌、旋轉肌袖（棘下肌／小圓肌）與中下斜方肌，有效改善圓肩駝背並平衡上肢推拉肌力。',
      steps: [
        '將 15kg 彈力帶固定於與臉部／上胸同高處，雙手掌心相對或微朝下抓握，後退一小步建立微張力，微屈膝站穩。',
        '吐氣由手肘引導往外、往後拉向耳朵兩側，拉至臉旁時同步將前臂向後外旋（像舉雙手投降），手肘高度略低於或齊平肩膀。',
        '頂峰感受後肩與上背夾緊停留 1 秒，再鼻吸 3 秒控制回放，全程身體不後仰、不聳肩。'
      ]
    },

    ex_pushup: {
      id: 'ex_pushup',
      phase: 'main',
      name: '椅子上斜伏地挺身（靠牆穩固版）',
      enName: 'Incline Chair Push-Up',
      equipment: ['普通穩固椅子（靠牆）'],
      durationLabel: '約 7 分鐘',
      sets: 3,
      reps: '8–12 下',
      restSec: 75,
      tempo: '2秒吸下放 - 1秒停 - 2秒吐推起',
      anim: 'inclinePushUp',
      youtubeId: 'jZg6AkBa6E8',
      youtubeTitle: '居家徒手訓練必看：伏地挺身手腕痛？女生這樣練成伏地挺身',
      youtubeChannel: '女力健身 Nuli App',
      youtubeDuration: '05:01',
      bonusVideos: [],
      breathing: '上方撐體先吸滿 360° 腹壓、夾緊臀部；鼻吸 2 秒控制胸口靠近椅緣（手肘往斜後方約 45° 夾，不外八聳肩）；口吐氣 2 秒推起並讓肩胛骨順暢前引。',
      rehabNote: '椅子高度讓新手更容易維持「頭、胸、骨盆一直線」的腹壓剛性；手腕若不適，可改握椅緣外側或把雙手微外旋 15°。',
      scienceNote: '同步訓練胸大肌、前三角肌、三頭肌與前鋸肌，並兼具水平推擠時的動態核心抗伸展效益。',
      steps: [
        '將穩固椅子頂住牆角防滑，雙手寬於肩膀抓握椅面兩側，雙腳往後退至身體呈斜直線。',
        '腹部與臀部同時收緊，避免腰椎向下塌陷。',
        '手肘朝身體斜後方 45° 彎曲下放至胸口接近椅緣，吐氣推回。'
      ]
    },

    ex_band_row: {
      id: 'ex_band_row',
      phase: 'main',
      name: '15kg 彈力帶坐姿划船',
      enName: 'Seated Resistance Band Row',
      equipment: ['15kg 彈力帶', '瑜珈墊'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '12–15 下',
      restSec: 60,
      tempo: '2秒吐拉 - 1秒夾背 - 3秒吸回',
      anim: 'seatedBandRow',
      youtubeId: 'h9iN9flDpI0',
      youtubeTitle: '彎腰駝背問題在肌肉沒力！強化背肌「彈力帶划船」學起來',
      youtubeChannel: '早安健康',
      youtubeDuration: '02:20',
      bonusVideos: [
        { id: 'h9iN9flDpI0', label: '基礎正確划船', title: '強化背肌「彈力帶划船」學起來', channel: '早安健康', duration: '02:20' },
        { id: 'voc5wOhon-A', label: '科學力線進階講解', title: '彈力繩練背三招，用科學力線提升練背成效', channel: '林勁瑋 x 大腦優先教練學院', duration: '07:46' }
      ],
      breathing: '預備吸氣挺直胸椎；向後拉彈力帶時「口吐氣」，引導肩胛骨向脊椎中下方滑動、肋骨保持不外翻（不要挺肚子代償）；吸氣 3 秒有控制地放回。',
      rehabNote: 'David Miao 特別提醒：練背最常見錯誤是「猛挺胸導致肋骨外翻」——請保持下肋骨溫柔內收，讓中下斜方肌與菱形肌真正做功。',
      scienceNote: '對抗現代人圓肩前引姿態，強化肩胛穩定肌群並平衡上肢推拉肌力比。',
      steps: [
        '坐於瑜珈墊上，雙腿前伸（膝微彎可減少大腿後側拉扯），彈力帶繞過雙腳足底中間。',
        '打直脊椎、頭頂向上延伸，雙手抓握帶端使預備時已有微張力。',
        '吐氣將手肘沿身體兩側往後拉向髖部方向，停留 1 秒夾緊肩胛再慢放。'
      ]
    },

    /* ==================== Day 2 主訓練 (40 分鐘) ==================== */
    ex_bridge: {
      id: 'ex_bridge',
      phase: 'main',
      name: '彈力帶雙腳／單腳臀橋',
      enName: 'Banded Glute Bridge (Bilateral to Single-Leg)',
      equipment: ['瑜珈墊', '15kg 彈力帶'],
      durationLabel: '約 7 分鐘',
      sets: 3,
      reps: '雙腳 15 下 或 單腳每側 10 下',
      restSec: 60,
      tempo: '2秒吐推 - 2秒頂峰收縮 - 2秒吸下',
      anim: 'gluteBridge',
      youtubeId: 'YI2xCG9jY_8',
      youtubeTitle: '橋式與呼吸啟動：基礎核心訓練 入門到進階',
      youtubeChannel: 'Alena 吳采容物理治療師',
      youtubeDuration: '07:45',
      bonusVideos: [
        { id: 'YI2xCG9jY_8', label: '物理治療師呼吸版', title: '橋式與呼吸啟動 基礎核心訓練', channel: 'Alena 吳采容物理治療師', duration: '07:45' },
        { id: 'uz1EYLh37A0', label: '全人物理治療所', title: '利用橋式搶救核心及臀肌', channel: '全人物理治療所', duration: '02:05' }
      ],
      breathing: '躺姿先鼻吸 360° 腹壓，腰貼墊；「吐氣時先輕捲一點尾椎」、夾緊臀部將骨盆推起至肩髖膝成一直線，肋骨絕不向上頂開（避免變成折腰動作）；吸氣有控制地放回。',
      rehabNote: '把 15kg 彈力帶套在膝蓋上方或橫跨髖部雙手壓地固定。若大腿後側抽筋，代表腳跟放太遠或臀肌沒啟動，把腳跟往屁股方向收回半步！',
      scienceNote: '低脊柱負荷下獲得極佳臀大肌頂峰張力，改善「久坐臀肌失憶症」與骨盆前傾。',
      steps: [
        '仰臥屈膝踩穩地板（腳跟離臀約一個半腳掌距離），15kg 彈力帶可環套雙膝上方微向外撐開。',
        '吐氣啟動下腹與臀肌將髖部抬離地面，頂峰停留 2 秒感受臀部緊實（不靠腰拱起）。',
        '吸氣一節一節放回墊面。第 4 週起可進階為單腳臀橋。'
      ]
    },

    ex_band_ohp: {
      id: 'ex_band_ohp',
      phase: 'main',
      name: '15kg 彈力帶過頭肩推（站姿／坐姿）',
      enName: 'Resistance Band Overhead Shoulder Press',
      equipment: ['15kg 彈力帶', '可選：1kg 啞鈴暖組'],
      durationLabel: '約 7 分鐘',
      sets: 3,
      reps: '10–12 下',
      restSec: 75,
      tempo: '2秒吐推 - 1秒穩 - 3秒吸下',
      anim: 'bandOverheadPress',
      youtubeId: 'L1Rka85j3aA',
      youtubeTitle: '彈力帶肩推 Resistance Band Shoulder Press',
      youtubeChannel: '健美女大生',
      youtubeDuration: '02:46',
      bonusVideos: [],
      breathing: '推舉前先吸一口 360° 腹壓、夾緊臀部鎖住骨盆不前傾；口吐氣將雙手推至耳朵斜前方正上方（不聳肩），手肘微鎖前停止，吸氣 3 秒控制下放至鎖骨前。',
      rehabNote: '若 15kg 彈力帶雙腳踩太重，請改「單腳踩住彈力帶中段」或「坐椅子上踩單股」調整阻力，確保推起時腰椎不反弓、下肋骨不翹起！',
      scienceNote: '垂直推舉提供脊柱軸向適度應力（Axial Loading）並鍛鍊三角肌前中束與上斜方協調力。',
      steps: [
        '單腳或雙腳踩住 15kg 彈力帶（依個人阻力挑選），雙手舉於鎖骨前、前臂垂直地面。',
        '微夾臀部鎖定下肋骨，避免手一舉高腰就往後折。',
        '吐氣向上推過頭頂至雙臂接近耳朵兩側，吸氣 3 秒慢放。'
      ]
    },

    ex_pullapart: {
      id: 'ex_pullapart',
      phase: 'main',
      name: '15kg 彈力帶水平拉開（美背抗圓肩）',
      enName: 'Resistance Band Pull-Apart',
      equipment: ['15kg 彈力帶'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '12–15 下',
      restSec: 60,
      tempo: '2秒吐拉開 - 1秒夾背 - 2秒吸回',
      anim: 'bandPullApart',
      youtubeId: 'kZNeqj-wtE0',
      youtubeTitle: 'How to Do A Band Pull Apart（體態與上背矯正教學）',
      youtubeChannel: 'Wellen（骨質健康物理治療團隊）',
      youtubeDuration: '01:52',
      bonusVideos: [
        { id: 'kZNeqj-wtE0', label: '標準肩胛動作示範', title: 'How to Do A Band Pull Apart', channel: 'Wellen', duration: '01:52' },
        { id: '4XuA53jeTJY', label: 'David Miao 肩胛復位', title: '調整呼吸，肩胛骨自然復位！', channel: 'David Miao | 金剛熊說康復', duration: '09:11' }
      ],
      breathing: '站姿保持骨盆與胸廓對齊；吐氣時想像把彈力帶「往左右兩側牆壁拉長」而非只是往後甩，感受後肩與肩胛骨內側收緊，脖子保持放鬆不聳肩。',
      rehabNote: '單股抓握 15kg 彈力帶較寬處即可；若覺得還是偏緊，可雙手握帶端並將手心朝上（外旋握法），同時啟動肩袖肌群且更好打開胸口！',
      scienceNote: '強化後三角肌、菱形肌與中下斜方肌，顯著改善久坐低頭族造成的肩頸僵硬與富貴包壓力。',
      steps: [
        '站姿與肩同寬，雙手與肩同高向前伸直，寬握單股彈力帶。',
        '保持肩膀下沉遠離耳朵，肋骨內收不挺腰。',
        '吐氣雙臂水平向外畫弧拉開至彈力帶輕觸胸口，停留 1 秒再吸氣慢回。'
      ]
    },

    ex_latraise: {
      id: 'ex_latraise',
      phase: 'main',
      name: '1kg 啞鈴精準側平舉＋招財貓肩袖外旋',
      enName: '1kg Dumbbell Lateral Raise & External Rotation',
      equipment: ['1kg 啞鈴 × 2'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '12–15 下',
      restSec: 45,
      tempo: '2秒吐舉 - 1秒停 - 3秒吸慢放',
      anim: 'dumbbellLateralRaise',
      youtubeId: 'G0HBr7tJH0I',
      youtubeTitle: '啞鈴側平舉——正確做法（不聳肩教學）',
      youtubeChannel: 'Gandy 健身教學',
      youtubeDuration: '03:35',
      bonusVideos: [],
      breathing: '吐氣時雙臂沿身體斜前方 30°（肩胛骨平面）向外抬起至與肩同高，感覺「手腕往遠處伸長」而非往上聳；吸氣 3 秒極慢下放製造充裕張力。',
      rehabNote: '1kg 啞鈴正好是肩袖肌群與三角肌中束「最安全且不誘發斜方肌代償」的黃金重量！每組最後 3 下可接續手肘貼肋骨 90° 向外打開的「招財貓肩外旋」，保護肩關節。',
      scienceNote: '肩胛平面（Scaption 30°）抬舉與高時間張力（TUT 3秒離心）能最大化中三角肌與棘下肌效益並保護肩峰下空間。',
      steps: [
        '雙手各持 1kg 啞鈴，站直建立腹壓，手臂微向前傾 30°（不是正側面）。',
        '吐氣用三角肌將手腕往斜遠方推出至水平高度（手肘略微彎曲）。',
        '吸氣數 3 秒極慢下放，全程保持脖子修長、肩膀不上提。'
      ]
    },

    ex_pallof: {
      id: 'ex_pallof',
      phase: 'main',
      name: '15kg 彈力帶帕洛夫抗旋轉推舉',
      enName: 'Pallof Press Anti-Rotation Core',
      equipment: ['15kg 彈力帶', '穩固門把／固定柱／椅子配重'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '每側 10 下',
      restSec: 60,
      tempo: '2秒吐推出 - 2秒抗旋轉停 - 2秒吸回',
      anim: 'pallofPress',
      youtubeId: '5Ip3KO3neJw',
      youtubeTitle: '站姿胸前核心抗旋轉推 Pallof Press 動作示範',
      youtubeChannel: 'Angie Creates 安吉',
      youtubeDuration: '00:23',
      bonusVideos: [],
      breathing: '側面站立拉住固定好的彈力帶；吸氣 360° 穩定軀幹後，口吐氣將雙手從胸口正前方筆直推出，抗拒彈力帶把身體拉轉過去的力量；停留 2 秒保持平順呼吸不聳肩，吸氣收回。',
      rehabNote: '沒有門扣時，可採「半跪姿」把彈力帶繞過穩固重物或請家人協助固定；這是最符合 David Miao「動態抗代償核心」的日常護腰神動作。',
      scienceNote: '高階抗旋轉（Anti-Rotation）訓練，同步活化腹內外斜肌、腹橫肌與臀中肌，保護單側負重與轉身動作。',
      steps: [
        '將彈力帶固定於與胸口同高處（如門把、重家具腳），側身站立雙手抱於胸前。',
        '橫移一小步產生側向拉力，雙腳與肩同寬、微屈膝穩定骨盆。',
        '吐氣向前推直雙臂停留 2 秒，抵抗彈力帶把身體拉歪，吸氣收回胸前。'
      ]
    },

    ex_birddog: {
      id: 'ex_birddog',
      phase: 'main',
      name: '四足跪姿鳥狗式（McGill 護腰三寶）',
      enName: 'Bird-Dog Spine Stability',
      equipment: ['瑜珈墊'],
      durationLabel: '約 5 分鐘',
      sets: 2,
      reps: '每側 8 下（每下停 2 秒）',
      restSec: 45,
      tempo: '2秒吐伸 - 2秒停 - 2秒吸回',
      anim: 'birdDog',
      youtubeId: 'kAkWUtcayOs',
      youtubeTitle: '鳥狗式（Bird-Dog）喚醒核心、延伸脊椎改善下背痛',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '05:18',
      bonusVideos: [],
      breathing: '預備建立 360° 腹壓後，吐氣沿著地面方向「拉長」對側手與腳（不要抬過臀部高度導致折腰），頂峰維持微吐氣或淺吸 2 秒，吸氣穩穩收回。',
      rehabNote: '重點不是抬多高，而是想像背上放了一杯滿水，伸腿時水杯絕對不能晃灑！',
      scienceNote: 'Stuart McGill 博士「護腰三寶 Big 3」核心動作之一，以極低椎間盤壓力強化多裂肌與背臀協同穩定。',
      steps: [
        '四足跪姿手在肩下、膝在髖下，保持頸椎與下背呈一條水平線。',
        '吐氣同時把左手往前延伸、右腳往後踢直（腳跟後蹬，高度不超過臀部）。',
        '停留 2 秒感受臀部與核心穩定，收回換邊。'
      ]
    },

    /* ==================== Day 3 主訓練 (40 分鐘) ==================== */
    ex_bss_band: {
      id: 'ex_bss_band',
      phase: 'main',
      featured: true,
      name: '⭐ 15kg 彈力帶保加利亞分腿蹲（進階漸進版）',
      enName: 'Banded Bulgarian Split Squat — Progressive Overload',
      equipment: ['普通穩固椅子（靠牆）', '15kg 彈力帶（或先用 1kg 啞鈴）'],
      durationLabel: '約 10 分鐘',
      sets: 3,
      reps: '每側 8–10 下',
      restSec: 90,
      tempo: '3秒吸下放 - 1秒穩壓 - 2秒吐爆發推起',
      anim: 'bandedBulgarianSplitSquat',
      youtubeId: 'Wl0tJmZ1ulo',
      youtubeTitle: 'How To: Resistance Band Bulgarian Split Squat（彈力帶分腿蹲示範）',
      youtubeChannel: 'Live Lean TV Daily Exercises',
      youtubeDuration: '00:48',
      bonusVideos: [
        { id: 'Wl0tJmZ1ulo', label: '彈力帶踩法示範', title: 'How To: Resistance Band Bulgarian Split Squat', channel: 'Live Lean TV', duration: '00:48' },
        { id: '-Rkf9lW-3U0', label: '進階肩掛彈力帶法', title: 'Resistance Band Bulgarian Split Squat', channel: 'Ambitious Athletics', duration: '00:55' },
        { id: 'W5KcWastJK0', label: '早安健康中文全教學', title: '保加利亞分腿蹲 基礎進階全教學', channel: '早安健康', duration: '04:23' },
        { id: 'xJ16U1Ymqlg', label: 'David Miao 盆底肌保護', title: '臀腿訓練與盆底肌功能保護', channel: 'David Miao | 金剛熊說康復', duration: '20:22' }
      ],
      breathing: '【吸氣 3 秒下蹲】鼻子深吸維持 360° 腹壓，軀幹微前傾 20°–25°；【底部穩壓 1 秒】保持膝蓋對齊第二腳趾不內夾；【吐氣 2 秒推起】抵抗彈力帶越往上越強的張力，口吐氣同時由前腳臀腿全力蹬直（絕不憋氣鎖喉）。',
      rehabNote: '【漸進負荷聰明選】第 1–2 週請先用「單手/雙手拿 1kg 啞鈴」熟悉平衡；第 3 週起將 15kg 彈力帶踩在前腳足弓下，雙手握帶垂於體側（較穩）或掛至肩上（進階）。因彈力帶在站起頂峰阻力最大，可把臀大肌收縮效率再拉高一個層次！',
      scienceNote: '結合單腳力學優勢與彈力帶漸進變阻（Accommodating Resistance），在居家無大槓鈴環境中依然能達到足夠的成骨機械張力與肌肥大刺激。',
      steps: [
        '椅子靠牆，先將 15kg 彈力帶踩在前腳足弓正下方，確認左右張力對稱。',
        '後腳腳尖輕放椅緣，雙手緊握彈力帶兩端垂於大腿兩側（或先用 1kg 啞鈴替代）。',
        '吸氣 3 秒慢下放、停 1 秒穩定髖膝，吐氣抵抗彈力帶阻力蹬回站姿。'
      ]
    },

    ex_band_squat: {
      id: 'ex_band_squat',
      phase: 'main',
      name: '15kg 彈力帶椅面箱式深蹲',
      enName: 'Banded Chair Box Squat',
      equipment: ['15kg 彈力帶', '普通穩固椅子'],
      durationLabel: '約 7 分鐘',
      sets: 3,
      reps: '12 下',
      restSec: 75,
      tempo: '3秒吸下坐 - 1秒輕觸椅面 - 1秒吐站起',
      anim: 'bandBoxSquat',
      youtubeId: 'CJVQJHpRG70',
      youtubeTitle: '三個新手必知的深蹲訓練小技巧，這樣做才不傷膝蓋、臀部更有感',
      youtubeChannel: '女力健身 Nuli App',
      youtubeDuration: '02:03',
      bonusVideos: [
        { id: 'CJVQJHpRG70', label: '護膝深蹲 3 技巧', title: '深蹲不傷膝蓋、臀部更有感', channel: '女力健身 Nuli App', duration: '02:03' },
        { id: 'xR4xwzOrenw', label: '彈力帶全身示範', title: '一條彈力帶帶你練全身', channel: '女力健身 Nuli App', duration: '05:23' }
      ],
      breathing: '站立預備先 360° 鼻吸撐開腹壓，帶著這股氣息「吸氣下坐」3 秒讓臀部輕觸椅面（不完全放鬆卸力）；口吐氣啟動臀腿推起，避免起身時膝蓋內夾。',
      rehabNote: '箱式深蹲是練習「先屈髖後屈膝」與控制離心速度的最佳保護工具；151cm 若覺得椅面略高，可用腳尖微朝外 15° 讓骨盆更有空間下沉。',
      scienceNote: '安全建立雙側下肢軸向負重與膝髖協同力矩，兼顧股四頭肌、臀肌與下肢骨骼應力刺激。',
      steps: [
        '雙腳踩住彈力帶與肩同寬（椅子就在臀部後方約 10 公分），彈力帶兩端掛肩或握於胸前。',
        '吸氣把屁股往後推向椅子，保持胸口朝前、膝蓋朝腳趾方向外推。',
        '臀部「輕吻」椅面停 1 秒（不整個人癱坐），吐氣踩實腳跟站起。'
      ]
    },

    ex_band_dual_row: {
      id: 'ex_band_dual_row',
      phase: 'main',
      name: '15kg 彈力帶俯身雙臂划船',
      enName: 'Bent-Over Bilateral Resistance Band Row',
      equipment: ['15kg 彈力帶'],
      durationLabel: '約 7 分鐘',
      sets: 3,
      reps: '12–15 下',
      restSec: 60,
      tempo: '2秒吐拉 - 1秒夾背 - 3秒吸回',
      anim: 'bilateralBandRow',
      youtubeId: '6jpQStLs3LM',
      youtubeTitle: '彈力帶俯身雙臂划船（練背教學）',
      youtubeChannel: 'TZ DFF',
      youtubeDuration: '00:43',
      bonusVideos: [
        { id: '6jpQStLs3LM', label: '俯身雙臂划船示範', title: '彈力帶俯身划船（練背）', channel: 'TZ DFF', duration: '00:43' },
        { id: 'voc5wOhon-A', label: '科學力線練背三招', title: '彈力繩練背三招，用科學力線提升練背成效', channel: '林勁瑋 x 大腦優先教練學院', duration: '07:46' },
        { id: 'h9iN9flDpI0', label: '坐姿雙臂划船參考', title: '強化背肌「彈力帶划船」學起來', channel: '早安健康', duration: '02:20' }
      ],
      breathing: '雙腳踩穩彈力帶、髖鉸鏈前傾約 45° 並先鼻吸 360° 撐起腹壓護腰；口吐氣時雙臂對稱將手肘「沿身體兩側往後褲袋方向拉起」，頂峰停留 1 秒感受雙側肩胛內收夾背；鼻吸 3 秒有控制地慢慢放回。',
      rehabNote: '保持頸椎與下背呈一直線（收下巴看斜前方地板），雙腳踩越寬阻力越大、踩窄一點較輕鬆；若覺得不夠緊可握低一點或交叉抓握，確保雙側背肌對稱發力、絕不用下背甩動代償！',
      scienceNote: '雙側水平拉動結合髖鉸鏈核心穩定，同步強化闊背肌、菱形肌、中下斜方肌與後側鏈脊柱抗屈曲肌力。',
      steps: [
        '雙腳與髖同寬穩穩踩住 15kg 彈力帶中段，微屈膝、臀部後推做髖鉸鏈使上半身前傾約 45°。',
        '雙手對稱抓握彈力帶兩端（調整握距使底部即有微張力），收緊核心維持背部平直、不圓背不聳肩。',
        '吐氣雙臂同時將手肘往腰際斜後方拉起，感受雙側背部夾緊 1 秒後再鼻吸 3 秒慢放。'
      ]
    },

    ex_chest_press: {
      id: 'ex_chest_press',
      phase: 'main',
      name: '15kg 彈力帶站姿胸推（抗圓肩胸肌訓練）',
      enName: 'Standing Resistance Band Chest Press',
      equipment: ['15kg 彈力帶'],
      durationLabel: '約 6 分鐘',
      sets: 3,
      reps: '12 下',
      restSec: 60,
      tempo: '2秒吐推出 - 1秒合胸 - 3秒吸回',
      anim: 'bandChestPress',
      youtubeId: '6-86jEAXA08',
      youtubeTitle: 'How To: Standing Resistance Band Chest Press',
      youtubeChannel: 'Live Lean TV Daily Exercises',
      youtubeDuration: '01:00',
      bonusVideos: [
        { id: '6-86jEAXA08', label: '站姿胸推標準示範', title: 'Standing Resistance Band Chest Press', channel: 'Live Lean TV', duration: '01:00' },
        { id: 'eO5PtIz51BQ', label: '迪卡儂彈力繩夾胸', title: '彈力繩夾胸 胸肌訓練教學', channel: '迪卡儂台灣', duration: '00:27' }
      ],
      breathing: '前後分腿站穩，彈力帶繞過肩胛骨下方、由腋下穿出；吸氣時手肘微內收於胸側打開胸口（保持肋骨不頂出），吐氣向前上方推直並感受胸部集中發力。',
      rehabNote: '與扶牆上斜伏地挺身不同，彈力帶胸推把手腕壓力降到零，還能順便訓練弓箭步站姿下的核心前後穩定度。',
      scienceNote: '強化胸大肌、前鋸肌與核心前側鏈穩定，幫助維持上身支撐力量。',
      steps: [
        '將 15kg 彈力帶繞過上背（肩胛骨處），雙手由腋下穿過握住帶端，雙腳呈前後弓箭步站穩。',
        '吐氣雙手向前推出至胸口正前方略內收，手腕保持中立不折腕。',
        '吸氣 3 秒控制收回至手肘呈 90° 左右，再接下一反覆。'
      ]
    },

    ex_sideplank: {
      id: 'ex_sideplank',
      phase: 'main',
      name: '屈膝側棒式（McGill 護腰側向核心）',
      enName: 'Modified Knee Side Plank',
      equipment: ['瑜珈墊'],
      durationLabel: '約 5 分鐘',
      sets: 3,
      reps: '每側撐 25–35 秒',
      restSec: 45,
      tempo: '持續平順 360° 呼吸',
      anim: 'kneeSidePlank',
      youtubeId: 'UsaVkF5We0c',
      youtubeTitle: '跪姿側棒式：側棒式退階版本、McGill Big 3 之一',
      youtubeChannel: 'Coach Hank 肌力體能訓練',
      youtubeDuration: '02:52',
      bonusVideos: [
        { id: 'UsaVkF5We0c', label: 'McGill 護腰跪姿版', title: '跪姿側棒式 Side Plank 退階版本', channel: 'Coach Hank', duration: '02:52' },
        { id: 'S1VXVCzFxIU', label: '物理治療師側棒解析', title: '側棒式訓練身體側面核心與單腳穩定', channel: '全人物理治療所', duration: '03:01' }
      ],
      breathing: '撐起後絕對「不要憋氣」！保持每 4 秒鼻吸、5 秒口吐的連續呼吸，在呼吸流動中維持腰側與臀中肌收緊，體會 David Miao 所說的「動態穩定呼吸」。',
      rehabNote: '側棒式直接強化保加利亞分腿蹲最需要的「骨盆側向穩定（臀中肌＋腰方肌）」；若肩膀痠，請確認手肘在肩膀正下方且手臂用力向下推墊！',
      scienceNote: 'McGill Big 3 核心處方之一，專攻腰方肌與腹斜肌側向穩定，顯著減少單腳訓練時骨盆歪斜。',
      steps: [
        '側躺於瑜珈墊，手肘對齊肩膀正下方，雙膝彎曲 90° 疊放（頭、胸、髖呈一直線）。',
        '先推地遠離耳朵，吐氣將髖部推離墊子並微微往前推直。',
        '穩定維持 25–35 秒並保持平穩呼吸，換邊進行。'
      ]
    },

    /* ==================== 訓後緩和與副交感修復 (10 分鐘) ==================== */
    cd_hipflexor: {
      id: 'cd_hipflexor',
      phase: 'cooldown',
      name: '90/90 跪姿髖屈肌伸展',
      enName: '90/90 Kneeling Hip Flexor Stretch',
      equipment: ['瑜珈墊'],
      durationLabel: '2.5 分鐘・每側 60 秒',
      sets: 1,
      reps: '每側 60 秒',
      restSec: 0,
      tempo: '深長慢呼吸',
      anim: 'hipFlexorStretch',
      youtubeId: 'LvUUoiisZP8',
      youtubeTitle: '拯救骨盆前傾的重要拉筋：「髖屈肌伸展運動」',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '04:19',
      bonusVideos: [],
      breathing: '先吐氣把尾椎微微往內捲（骨盆後傾），再夾緊後腳那一側的屁股！每一口吐氣都讓髖前側（鼠蹊部）柔和放鬆下沉，絕不用折腰去硬壓。',
      rehabNote: '做完「保加利亞分腿蹲」後，後腳大腿前側與髂腰肌一定需要這個釋放，才能防止骨盆前傾或下背緊繃。',
      scienceNote: '恢復髖伸展活動度，降低久坐與下肢推蹬訓練後的腰大肌張力。',
      steps: [
        '單膝跪於瑜珈墊（膝蓋下可墊折疊毛巾），前後腳皆呈 90°。',
        '先收下腹把尾骨微捲向正前方，夾緊跪地側臀肌。',
        '身體不前傾也不仰腰，輕微重心前移至鼠蹊部有溫和拉感，深呼吸 60 秒換邊。'
      ]
    },

    cd_piriformis: {
      id: 'cd_piriformis',
      phase: 'cooldown',
      name: '仰臥穿針式（梨狀肌與臀部深層伸展）',
      enName: 'Supine Figure-4 Piriformis Stretch',
      equipment: ['瑜珈墊'],
      durationLabel: '2.5 分鐘・每側 60 秒',
      sets: 1,
      reps: '每側 60 秒',
      restSec: 0,
      tempo: '鼻吸 4 秒 - 口吐 6 秒放鬆',
      anim: 'figure4Stretch',
      youtubeId: '02F26KyXStI',
      youtubeTitle: '居家復健輕鬆做：髖關節 梨狀肌伸展運動',
      youtubeChannel: '長安醫院',
      youtubeDuration: '01:04',
      bonusVideos: [],
      breathing: '每次口吐 6 秒時，才把大腿再輕輕拉近胸口 1 公分，同時讓下背與尾骨安穩貼在墊子上，肩膀完全放鬆垂地。',
      rehabNote: '精準舒緩保加利亞分腿蹲與臀橋後緊繃的臀大肌與深層梨狀肌，預防假性坐骨神經不適。',
      scienceNote: '安全降低髖關節外旋肌群張力且全程脊椎無負重。',
      steps: [
        '仰臥屈膝，將右腳踝跨放在左大腿膝蓋上方形成「4 字型」。',
        '雙手穿過腿間抱住左大腿後側（或小腿前側），緩慢拉向胸口。',
        '維持頭頸肩膀貼墊不聳肩，深呼吸 60 秒後換側。'
      ]
    },

    cd_childpose: {
      id: 'cd_childpose',
      phase: 'cooldown',
      name: '嬰兒式側向伸展＋後背擴張呼吸',
      enName: 'Child’s Pose Side Reach & Posterior Expansion',
      equipment: ['瑜珈墊'],
      durationLabel: '2 分鐘・左45秒 / 右45秒 / 中央30秒',
      sets: 1,
      reps: '左 45s / 右 45s / 中 30s',
      restSec: 0,
      tempo: '4秒吸飽後背 - 6秒融化吐氣',
      anim: 'childPose',
      youtubeId: 'XHFeeRSib18',
      youtubeTitle: '「嬰兒姿 Child’s Pose」輕柔伸展下背與臀部（運動後收操）',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '03:36',
      bonusVideos: [],
      breathing: 'David Miao 最推薦的「後縱膈／後背擴張呼吸」：吸氣時想像氣體把後背胸罩扣帶處向上撐飽滿，吐氣時讓胸口與額頭融化般沉向瑜珈墊。',
      rehabNote: '側向伸展能同步拉開與橫膈膜相連的闊背肌與腰方肌，立刻改善訓練後的淺快胸式呼吸。',
      scienceNote: '誘導副交感神經（迷走神經）活化，加速運動後心率回落與皮質醇下降。',
      steps: [
        '雙膝微開跪坐腳跟上，雙手往前延伸額頭輕點地。',
        '雙手一起向左斜前方走步延伸 45 秒，吸氣撐開右側腋下與側背。',
        '再向右斜前方延伸 45 秒，最後回到正中央做 3 次長吐氣。'
      ]
    },

    cd_chest_rec: {
      id: 'cd_chest_rec',
      phase: 'cooldown',
      name: '靠牆胸肌伸展＋椅面 90/90 副交感收操呼吸',
      enName: 'Chest Stretch & 90/90 Parasympathetic Reset',
      equipment: ['牆面／門框', '普通椅子', '瑜珈墊'],
      durationLabel: '3 分鐘',
      sets: 1,
      reps: '胸肌每側 45s ＋ 躺姿呼吸 90s',
      restSec: 0,
      tempo: '4秒鼻吸 - 2秒停 - 7秒慢吐',
      anim: 'legsUpRecovery',
      youtubeId: 'E5HTUT0AlVw',
      youtubeTitle: '「胸大肌」伸展運動：改善圓肩駝背與胸口緊繃',
      youtubeChannel: '全人物理治療所',
      youtubeDuration: '02:31',
      bonusVideos: [
        { id: 'E5HTUT0AlVw', label: '胸大肌伸展教學', title: '胸大肌伸展運動（改善圓肩駝背）', channel: '全人物理治療所', duration: '02:31' },
        { id: 'cGCjqeXDqNk', label: '90/90 躺姿呼吸收操', title: '90 90躺姿呼吸', channel: '練健康 LKK Wellness', duration: '01:07' }
      ],
      breathing: '最後 90 秒將小腿放回椅子呈 90/90 仰臥，閉眼進行「4 秒鼻吸 → 2 秒輕停 → 7 秒絲線般慢吐」，讓心率降回靜止狀態、完成今日自律神經重整。',
      rehabNote: '「有始有終的呼吸閉環」：以 90/90 呼吸開啟重訓，也以長吐氣 90/90 呼吸收尾，對於睡眠品質與肌肉修復極為關鍵。',
      scienceNote: '延長呼氣時間（吸吐比約 1:1.75）可顯著提升心率變異度（HRV）並促進重訓後合成代謝恢復。',
      steps: [
        '前臂輕貼門框或牆角呈 90°，同側腳向前微踏半步打開胸前肌群，每側 45 秒。',
        '回到瑜珈墊將小腿輕架在椅面上，雙手掌心朝上放身體兩側。',
        '專注進行 6–8 次「4吸-2停-7吐」慢速呼吸，結束完整 60 分鐘訓練。'
      ]
    },

    /* ==================== 有氧模組 (非重訓日) ==================== */
    cardio_slowjog: {
      id: 'cardio_slowjog',
      phase: 'cardio',
      name: 'Zone 2 居家可調步頻超慢跑／快走',
      enName: 'Zone 2 Adjustable BPM Slow Jogging / Brisk Walk',
      equipment: ['瑜珈墊（赤腳或穿緩衝運動鞋）', '內建可調式節拍器（168 / 172 / 180 BPM）'],
      durationLabel: '30–40 分鐘（可從 20 分起步）',
      sets: 1,
      reps: '20–40 分鐘連續有氧',
      restSec: 0,
      tempo: '168–180 步/分鐘・微笑鼻呼吸',
      anim: 'slowJogging',
      youtubeId: 'YQGfUEv2ewo',
      youtubeTitle: '節拍超慢跑 180bpm／30分鐘節拍器跟練',
      youtubeChannel: '早安健康',
      youtubeDuration: '30:13',
      bonusVideos: [
        { id: 'YQGfUEv2ewo', label: '30分鐘 180BPM 節拍器版', title: '節拍超慢跑 180bpm／30分鐘節拍器', channel: '早安健康', duration: '30:13' },
        { id: 'TtbrOIUYtGw', label: '30分鐘初學音樂＋暖身伸展', title: '30分鐘 超慢跑｜初學節拍超慢跑 180BPM 有音樂', channel: '一米六健身服利社', duration: '35:07' }
      ],
      breathing: '【鼻吸鼻吐或 2 吸 2 吐節奏】維持「能輕鬆講完整句話（Talk Test）」的強度！一但喘到需要張大嘴急促呼吸，代表超過 Zone 2、立刻微調成快走或縮小步幅。',
      rehabNote: '微屈膝、前腳掌先輕著地再順勢落跟，腳步聲越輕越好！不彈跳、不震膝蓋，卻能給下肢骨骼最溫和有效的衝擊養分。',
      scienceNote: 'Zone 2 心率區間為 105–122 bpm（能順暢對話的強度），在不拉高壓力荷爾蒙皮質醇的前提下最大化粒線體功能與脂肪代謝。',
      steps: [
        '打開本頁內建「可調式超慢跑節拍器（168 / 172 / 180 快捷鍵）」或播放上方 30 分鐘跟練影片。',
        '膝蓋微彎保持彈性（像彈簧），身體直立微前傾，小碎步跟著節拍落地。',
        '跑完別忘了做 3 分鐘小腿與大腿前側伸展並補充水分。'
      ]
    }
  },

  workouts: {
    day1: {
      id: 'day1',
      label: 'Day 1｜週一',
      title: '下肢臀腿主導 ＋ 保加利亞分腿蹲主打',
      duration: '約 60 分鐘',
      focus: '建立單腳穩定、臀大肌啟動、腹內壓呼吸控制與上肢基礎推拉',
      warmupIds: ['wu_breath', 'wu_catcow', 'wu_openbook', 'wu_hinge'],
      mainIds: ['ex_bss_glute', 'ex_deadbug', 'ex_band_facepull', 'ex_pushup', 'ex_band_row'],
      cooldownIds: ['cd_hipflexor', 'cd_piriformis', 'cd_childpose', 'cd_chest_rec']
    },
    day2: {
      id: 'day2',
      label: 'Day 2｜週三',
      title: '美背肩袖矯正 ＋ 臀橋與抗旋轉核心',
      duration: '約 60 分鐘',
      focus: '改善圓肩駝背與頸肩痠痛、強化臀橋後鏈與側向核心穩定',
      warmupIds: ['wu_breath', 'wu_catcow', 'wu_openbook', 'wu_hinge'],
      mainIds: ['ex_bridge', 'ex_band_ohp', 'ex_pullapart', 'ex_latraise', 'ex_pallof', 'ex_birddog'],
      cooldownIds: ['cd_hipflexor', 'cd_piriformis', 'cd_childpose', 'cd_chest_rec']
    },
    day3: {
      id: 'day3',
      label: 'Day 3｜週五',
      title: '全身整合力量 ＋ 彈力帶保加利亞分腿蹲進階',
      duration: '約 60 分鐘',
      focus: '15kg 彈力帶漸進負重刺激骨密度、俯身雙臂划船與護腰側棒式',
      warmupIds: ['wu_breath', 'wu_catcow', 'wu_openbook', 'wu_hinge'],
      mainIds: ['ex_bss_band', 'ex_band_squat', 'ex_band_dual_row', 'ex_chest_press', 'ex_sideplank'],
      cooldownIds: ['cd_hipflexor', 'cd_piriformis', 'cd_childpose', 'cd_chest_rec']
    }
  },

  davidMiaoLibrary: [
    {
      id: 'dm_1',
      title: '《膈肌》正確呼吸的關鍵！核心穩定的真正起點',
      youtubeId: 'WfmdKqA5Up8',
      duration: '03:38',
      anim: 'breathing360',
      summary: '拆解橫膈膜在呼吸與脊椎穩定中的關鍵角色，理解為什麼重訓前要先喚醒膈肌。'
    },
    {
      id: 'dm_2',
      title: '別踩坑！呼吸訓練順序超重要！',
      youtubeId: 'QagVXGz0i1Y',
      duration: '03:22',
      anim: 'breathing360',
      summary: '講解為什麼不能亂順序練呼吸，先重建正確節奏才能把力量傳導到四肢。'
    },
    {
      id: 'dm_3',
      title: '呼吸訓練的正確順序（完整實操解析）',
      youtubeId: 'eSqp04vOW08',
      duration: '09:59',
      anim: 'breathing360',
      summary: '循序漸進建立腹內壓（IAP），避免重訓時腰椎代償或過度吸氣聳肩。'
    },
    {
      id: 'dm_4',
      title: '背僵硬，呼吸淺？一招解放胸椎！',
      youtubeId: 'zTUVItqO3aY',
      duration: '29:47',
      anim: 'openBook',
      summary: '胸椎活動度與呼吸深度相輔相成，解開上背緊繃讓橫膈膜與肩胛骨重新對位。'
    },
    {
      id: 'dm_5',
      title: '調整呼吸，肩胛骨自然復位！',
      youtubeId: '4XuA53jeTJY',
      duration: '09:11',
      anim: 'bandPullApart',
      summary: '上肢練肩背總是斜方肌痠痛？從肋骨與呼吸位置下手，肩胛骨自然穩定回位。'
    },
    {
      id: 'dm_6',
      title: '一個扎心的真相：臀腿訓練最容易把盆底肌功能練壞',
      youtubeId: 'xJ16U1Ymqlg',
      duration: '20:22',
      anim: 'bulgarianSplitSquat',
      summary: '女性必看！在做保加利亞分腿蹲與深蹲時，如何運用正確呼吸保護盆底肌而非向下壓迫。'
    }
  ],

  roadmap: [
    {
      phase: '第 1–2 週｜神經適應與呼吸建基期',
      badge: 'RPE 6–7（預留 3–4 下餘力）',
      details: [
        '保加利亞分腿蹲先採「徒手或輕扶牆壁」，專注學習 360° 鼻吸下放、口吐推起，不追求大重量。',
        '每次訓練確實做滿 10 分鐘訓前呼吸＋胸椎喚醒，把「不聳肩、不折腰」刻進動作記憶。',
        '非重訓日可先從 20 分鐘 Zone 2 超慢跑或快走開始，累計每週 60–90 分鐘。'
      ]
    },
    {
      phase: '第 3–5 週｜節奏張力與單腳穩定期',
      badge: 'RPE 7–8（預留 2–3 下餘力）',
      details: [
        'Day 1 保加利亞分腿蹲開始雙手各持 1kg 啞鈴；Day 3 嘗試單腳踩住 15kg 彈力帶執行漸進負重！',
        '嚴格執行「3 秒離心下放＋1 秒底部停頓」，用時間張力（TUT）最大化肌力刺激。',
        '臀橋進階到單腳臀橋，Zone 2 有氧拉長至 30–35 分鐘，每週達 90–120 分鐘。'
      ]
    },
    {
      phase: '第 6–8 週｜漸進超負荷與護骨強化期',
      badge: 'RPE 8–8.5（最後 2 下明顯吃力）',
      details: [
        '達成科學研究（LIFTMOR／ACSM）護骨關鍵：每組最後 1–2 下需要專注用力完成、但不犧牲呼吸與脊椎中立。',
        '保加利亞分腿蹲可採用「1.5 次數法」（蹲到底→起身一半→再蹲到底→推起算 1 下）突破居家啞鈴重量限制。',
        '飲食配合每公斤體重 1.2–1.6g 蛋白質（約 55–74g/天）＋維生素 D／鈣與每晚 7–8 小時睡眠修復。'
      ]
    }
  ]
};
