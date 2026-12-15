"use client";
import { createContext, useState, useEffect, useContext, useRef, type ReactNode } from "react";
import { Check, Globe2, ChevronDown } from "lucide-react";
import { decorations, type Decoration } from "./christmas";
const languages = ["English", "繁體中文", "简体中文"];
const short = ["EN", "繁", "简"];
const codes = ["en", "zh-Hant", "zh-Hans"];
const phrases = {
  title: ["⛅️’s Christmas Tree", "⛅️的聖誕樹", "⛅️的圣诞树"],
  tree: ["’s Christmas Tree", "的聖誕樹", "的圣诞树"],
  alt: [
    "A golden star shines atop a mint-green fir in a snowy village.",
    "雪村裡，淺藍綠的聖誕樹頂亮著一顆金星。",
    "雪村里，浅蓝绿的圣诞树顶亮着一颗金星。",
  ],
  play: ["Play music", "播放聖誕音樂", "播放圣诞音乐"],
  mute: ["Turn off music", "關閉聖誕音樂", "关闭圣诞音乐"],
  language: ["Language", "切換語言", "切换语言"],
  write: ["Write a wish", "寫下祝福", "写下祝福"],
  read: ["Read wishes", "閱讀祝福", "阅读祝福"],
  first: [
    "Write a wish to read what others shared.",
    "掛上祝福後，就能閱讀大家的留言",
    "挂上祝福后，就能阅读大家的留言",
  ],
  tap: ["Tap an ornament to read", "點選裝飾讀祝福", "点选装饰读祝福"],
  edit: ["Edit my wish", "編輯我的祝福", "编辑我的祝福"],
  mine: ["My wish", "我的祝福", "我的祝福"],
  from: ["Wish from ", "來自", "来自"],
  locked: ["Write a wish to open", "寫下祝福後閱讀", "写下祝福后阅读"],
  one: ["wish", "份祝福", "份祝福"],
  many: ["wishes", "份祝福", "份祝福"],
  count: ["", "已收到", "已收到"],
  close: ["Close", "關閉", "关闭"],
  compose: ["A wish for Cloudy", "寫下聖誕祝福", "写下圣诞祝福"],
  updated: ["Your wish has been updated!", "你的祝福已更新！", "你的祝福已更新！"],
  editHint: [
    "Your ornament will keep its spot on the tree.",
    "更新後，祝福會留在樹上原來的位置。",
    "更新后，祝福会留在树上原来的位置。",
  ],
  hint: [
    "Everyone who leaves a wish can read yours.",
    "掛上祝福的朋友都能讀到這封信。",
    "挂上祝福的朋友都能读到这封信。",
  ],
  name: ["Your name", "你的名字", "你的名字"],
  nickname: ["Name or nickname", "名字或暱稱", "名字或昵称"],
  message: ["Your message", "想對 Cloudy 說的話", "想对 Cloudy 说的话"],
  placeholder: [
    "Dear Cloudy, this Christmas I hope…",
    "聖誕快樂！今年想和你說⋯⋯",
    "圣诞快乐！今年想和你说……",
  ],
  choose: ["Pick an ornament", "選一件裝飾", "选一件装饰"],
  preview: ["Preview", "預覽動畫", "预览动画"],
  hang: ["Hang my wish", "把祝福掛上樹", "把祝福挂上树"],
  saving: ["Saving…", "正在儲存⋯", "正在保存…"],
  update: ["Save changes", "儲存修改", "保存修改"],
  all: ["All wishes", "所有祝福", "所有祝福"],
  open: ["Choose a wish to open it.", "點選一封來讀吧。", "点选一封来读吧。"],
  to: ["Dear Cloudy,", "給 Cloudy", "给 Cloudy"],
  prev: ["Previous", "上一封", "上一封"],
  next: ["Next", "下一封", "下一封"],
  share: ["Share this tree", "分享聖誕樹", "分享圣诞树"],
  shareText: [
    "Come hang a wish on ⛅️’s Christmas tree!",
    "來⛅️的聖誕樹上掛一份祝福吧！",
    "来⛅️的圣诞树上挂一份祝福吧！",
  ],
  anyone: [
    "Anyone with the link can leave a wish.",
    "任何拿到連結的人都能留言。",
    "任何拿到链接的人都能留言。",
  ],
  after: [
    "They can read the others once they add their own.",
    "掛上自己的祝福後，才會看到其他人的留言。",
    "挂上自己的祝福后，才能看到其他人的留言。",
  ],
  link: ["Tree link", "聖誕樹連結", "圣诞树链接"],
  copied: ["Link copied", "已複製連結", "已复制链接"],
  copy: ["Copy link", "複製連結", "复制链接"],
  send: ["Share with friends", "傳給朋友", "分享给朋友"],
  manual: [
    "Select the link and copy it to share.",
    "請選取連結，再複製給朋友。",
    "请选择链接，再复制给朋友。",
  ],
  missing: [
    "Please enter your name and a message.",
    "請留下你的名字和祝福。",
    "请留下你的名字和祝福。",
  ],
  offline: ["Offline · Tap to retry", "連線中斷，點此重試", "连接中断，点击重试"],
  unavailable: [
    "Your draft is still here. Please try again.",
    "留言還在，請稍後再試。",
    "留言还在，请稍后再试。",
  ],
  wait: [
    "The tree is still loading. Try again in a moment.",
    "正在連接聖誕樹，請稍等一下再試。",
    "正在连接圣诞树，请稍等再试。",
  ],
  audioError: [
    "Music is unavailable in this browser.",
    "這個瀏覽器暫時無法播放音樂。",
    "这个浏览器暂时无法播放音乐。",
  ],
  cookieError: [
    "Allow cookies and reload the page to leave a wish.",
    "請允許瀏覽器使用 Cookie，重新載入後再試。",
    "请允许浏览器使用 Cookie，刷新页面后再试。",
  ],
  already: ["Already left a wish?", "已經寫過祝福？", "已经写过祝福？"],
  saveAccess: ["Save my access code", "保存我的訪問碼", "保存我的访问码"],
  restoreAccess: ["Welcome back", "歡迎回來", "欢迎回来"],
  accessHint: [
    "Your browser will remember you. Keep this private code as a backup to read wishes and edit your card if you return on another device or your browser forgets you.",
    "瀏覽器會自動記住你。也可以保存這份私人訪問碼，換裝置或記錄遺失時，用它恢復閱讀和編輯自己的祝福。",
    "浏览器会自动记住你。也可以保存这份私人访问码，换设备或记录丢失时，用它恢复阅读和编辑自己的祝福。",
  ],
  restoreHint: [
    "Paste the access code you saved after leaving your wish. Your ornament will stay in its place.",
    "貼上留言後保存的訪問碼，就能繼續閱讀。原來的掛飾會留在樹上。",
    "粘贴留言后保存的访问码，就能继续阅读。原来的挂饰会留在树上。",
  ],
  accessCode: ["My private access code", "我的私人訪問碼", "我的私人访问码"],
  accessPrivate: [
    "Keep this code to yourself. Anyone with it can read wishes and edit your card.",
    "請自己保管。拿到訪問碼的人可以閱讀祝福和修改你的留言。",
    "请自己保管。拿到访问码的人可以阅读祝福和修改你的留言。",
  ],
  copyAccess: ["Copy access code", "複製訪問碼", "复制访问码"],
  accessCopied: ["Access code copied", "已複製訪問碼", "已复制访问码"],
  downloadAccess: ["Save as a file", "儲存為檔案", "保存为文件"],
  restore: ["Continue reading", "繼續閱讀", "继续阅读"],
  accessLoading: ["Connecting…", "正在連線⋯", "正在连接…"],
  accessFailed: [
    "We couldn't check your code. Please check your connection and try again.",
    "暫時無法驗證，請檢查網路後重試。",
    "暂时无法验证，请检查网络后重试。",
  ],
  accessInvalid: [
    "This code doesn't match a wish on this tree. Check the full code and website address.",
    "找不到這份訪問碼對應的祝福，請確認代碼完整，且正在原來的網站。",
    "找不到这份访问码对应的祝福，请确认代码完整，且正在原来的网站。",
  ],
  noAccessCode: [
    "A name alone can't restore access. If you haven't saved a code, try the browser you used to leave your wish.",
    "只有名字無法恢復權限。如果沒有保存過訪問碼，請先試試原來留言的瀏覽器。",
    "只有名字无法恢复权限。如果没有保存过访问码，请先试试原来留言的浏览器。",
  ],
  retry: ["Try again", "重試", "重试"],
  copyAccessManual: ["Select and copy the code above.", "請選取上面的訪問碼並複製。", "请选择上面的访问码并复制。"],
  invalid: [
    "Please reload this page and try again.",
    "請重新載入這個頁面後再試。",
    "请刷新此页面后再试。",
  ],
  skip: ["Skip", "略過", "跳过"],
  replay: ["Replay", "重播", "重播"],
  thank: ["Thank you for your wish", "謝謝你的祝福", "谢谢你的祝福"],
  christmas: ["Merry Christmas!", "聖誕快樂！", "圣诞快乐！"],
  back: ["Back to my card", "回到卡片", "回到卡片"],
  seeTree: ["See the tree", "回到聖誕樹", "回到圣诞树"],
  show: ["Watch the bunny", "重看小兔子掛祝福", "重看小兔子挂祝福"],
  bringing: [
    "A white rabbit in a cloud hangs your ornament, peeks over a book, winks and waves to you.",
    "雲裡的白兔把祝福掛上樹，從書後探頭，向你眨眼、揮手。",
    "云里的白兔把祝福挂上树，从书后探头，向你眨眼、挥手。",
  ],
} as const;
type Index = 0 | 1 | 2;
type Word = keyof typeof phrases;
const Locale = createContext<{ index: Index; switchTo: (language: Index) => void }>({
  index: 0,
  switchTo: () => {},
});
export function useLanguage() {
  const { index, switchTo } = useContext(Locale);
  return {
    index,
    switchTo,
    en: index === 0,
    t: (key: Word) => phrases[key][index],
    label: (key: Decoration) => decorations[key][index],
  };
}
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [index, change] = useState<Index>(0);
  useEffect(() => {
    try {
      const found = codes.indexOf(localStorage.getItem("cloudy-language") ?? "");
      if (found >= 0) change(found as Index);
      else if (/^zh/i.test(navigator.language))
        change(/hant|tw|hk|mo/i.test(navigator.language) ? 1 : 2);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = codes[index];
    document.title = phrases.title[index];
  }, [index]);
  function switchTo(language: Index) {
    change(language);
    try {
      localStorage.setItem("cloudy-language", codes[language]);
    } catch {}
  }
  return <Locale.Provider value={{ index, switchTo }}>{children}</Locale.Provider>;
}
export function LanguagePicker() {
  const { index, switchTo, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div
      className="language"
      ref={menu}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        onClick={() => setOpen((v) => !v)}
        type="button"
        className="circle select-lang"
        aria-label={t("language") + " · " + languages[index]}
        aria-expanded={open}
        title={t("language")}
      >
        <Globe2 size={18} />
        {short[index]}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="languages" role="group" aria-label={t("language")}>
          {languages.map((option, i) => (
            <button
              type="button"
              key={option}
              lang={codes[i]}
              aria-pressed={i === index}
              onClick={() => {
                switchTo(i as Index);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {option}
              {i === index && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
