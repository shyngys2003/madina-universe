import World3D from "./World3D";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  LockKeyhole,
  MoonStar,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import "./App.css";

type Chapter = "intro" | "stars" | "world" | "letter";

const starMessages = [
  {
    title: "Твоя улыбка",
    text: "Есть улыбки, которые просто украшают лицо. А есть твоя — после которой весь день становится немного светлее.",
    symbol: "☀",
  },
  {
    title: "Твой характер",
    text: "Мне нравится, что ты настоящая. Со своим мнением, принципами, мечтами и маленькими особенностями.",
    symbol: "✦",
  },
  {
    title: "Твоя доброта",
    text: "В тебе есть тепло, которое не всегда заметно с первого взгляда. Но именно оно делает тебя особенной.",
    symbol: "♡",
  },
  {
    title: "Наше время",
    text: "Я хочу собирать с тобой простые моменты: разговоры, прогулки, смех и воспоминания, к которым приятно возвращаться.",
    symbol: "☾",
  },
];

const places = [
  {
    name: "Наш маленький дом",
    subtitle: "Место, где всегда тепло",
    description:
      "Пусть это будет символом нашего уютного мира — места, где можно быть собой, говорить обо всём и просто молчать рядом.",
    icon: "⌂",
  },
  {
    name: "Сад воспоминаний",
    subtitle: "Моменты, которые хочется беречь",
    description:
      "Здесь будут расти наши общие воспоминания: смешные истории, маленькие победы, прогулки и неожиданные приключения.",
    icon: "❀",
  },
  {
    name: "Озеро спокойствия",
    subtitle: "Когда весь мир немного тише",
    description:
      "Иногда счастье — это просто сидеть рядом, смотреть на воду и понимать, что сейчас всё хорошо.",
    icon: "≈",
  },
];

function App() {
  const [chapter, setChapter] = useState<Chapter>("intro");
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<number | null>(null);
  const [letterOpened, setLetterOpened] = useState(false);
  const [seen, setSeen] = useState<number[]>([]);
  const allStarsFound = seen.length === starMessages.length;

  const goTo = (next: Chapter) => {
    setChapter(next);
    setSelectedStar(null);
    setSelectedPlace(null);
    if (next === "stars") setSeen([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const nextChapter = () => {
    if (chapter === "intro") goTo("stars");
    else if (chapter === "stars") goTo("world");
    else if (chapter === "world") goTo("letter");
  };

  return (
    <main className="app-shell" data-chapter={chapter}>
      <div className="night-layer" aria-hidden="true" />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <button className="brand" onClick={() => goTo("intro")}>
          <span className="brand-mark"><Heart size={15} fill="currentColor" /></span>
          <span>MADINA</span>
        </button>
        <div className="topbar-note">
          <Sparkles size={14} />
          <span>A universe made for you</span>
        </div>
        <div className="chapter-dots" aria-label={`Глава ${chapter === "intro" ? 1 : chapter === "stars" ? 2 : chapter === "world" ? 3 : 4} из 4`}>
          {(["intro", "stars", "world", "letter"] as Chapter[]).map((item) => <span key={item} className={chapter === item ? "active" : ""} />)}
        </div>
        <span className="chapter-count">
          {chapter === "intro" ? "00" : chapter === "stars" ? "01" : chapter === "world" ? "02" : "03"}
          <span> / 03</span>
        </span>
      </header>

      <AnimatePresence mode="wait">
        {chapter === "intro" && (
          <motion.section
            key="intro"
            className="intro-screen"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.65 }}
          >
            <div className="intro-orbit">
              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />
              <div className="orbit-center"><Heart fill="currentColor" size={34} /></div>
              <span className="orbit-star star-a">✦</span>
              <span className="orbit-star star-b">✧</span>
              <span className="orbit-star star-c">✦</span>
            </div>

            <p className="eyebrow"><span /> A LITTLE SURPRISE FOR YOU <span /></p>
            <h1>
              Hello, <em>Madina.</em>
            </h1>
            <p className="intro-copy">
              Я приготовил для тебя маленькую вселенную.
              <br />
              В ней нет случайных звёзд — каждая напоминает мне о тебе.
            </p>
            <button className="primary-button" onClick={nextChapter}>
              Начать наше путешествие <ArrowRight size={17} />
            </button>
            <p className="soft-note">создано с теплом, специально для тебя</p>
            <div className="scroll-hint"><span /> YOUR STORY BEGINS HERE</div>
          </motion.section>
        )}

        {chapter === "stars" && (
          <motion.section
            key="stars"
            className="chapter-screen stars-screen"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
          >
            <p className="eyebrow"><MoonStar size={15} /> CHAPTER 01 · THE SKY</p>
            <h2>Ты — моя <em>звезда.</em></h2>
            <p className="section-intro">
              В этой вселенной есть несколько звёзд.
              <br />Нажми на каждую — у каждой есть кое-что для тебя.
            </p>

            <div className="sky-panel">
              <div className="sky-glow" />
              <span className="shooting-star" aria-hidden="true" />
              {Array.from({ length: 34 }).map((_, i) => (
                <span
                  className="tiny-star"
                  key={i}
                  style={{
                    left: `${(i * 37 + 11) % 96}%`,
                    top: `${(i * 53 + 9) % 90}%`,
                    animationDelay: `${(i % 7) * 0.35}s`,
                  }}
                />
              ))}
              {starMessages.map((message, index) => (
                <button
                  key={message.title}
                  className={`big-star big-star-${index + 1} ${selectedStar === index ? "active" : ""} ${seen.includes(index) ? "seen" : ""}`}
                  onClick={() => { setSelectedStar(index); setSeen((current) => current.includes(index) ? current : [...current, index]); }}
                  aria-label={message.title}
                >
                  <Star size={index === 1 ? 31 : 25} fill="currentColor" />
                  <span>{message.title}</span>
                </button>
              ))}
              {allStarsFound && (
                <svg className="constellation-heart" viewBox="0 0 520 300" aria-hidden="true">
                  <path d="M104 85 L416 68 L375 235 L145 230 Z M104 85 Q260 8 416 68" />
                </svg>
              )}
              <div className="sky-caption">{`НАЙДЕНО ${seen.length} / 4 · FOUR LITTLE THINGS I ADORE`}</div>
            </div>

            <AnimatePresence mode="wait">
              {selectedStar !== null && (
                <motion.div
                  className="message-card"
                  key={selectedStar}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <span className="message-symbol">{starMessages[selectedStar].symbol}</span>
                  <div>
                    <h3>{starMessages[selectedStar].title}</h3>
                    <p>{starMessages[selectedStar].text}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button className="primary-button" onClick={nextChapter} disabled={!allStarsFound}>
              {allStarsFound ? <>Открыть наш маленький мир <ArrowRight size={17} /></> : <>Найдено {seen.length} / 4 <LockKeyhole size={15} /></>}
            </button>
          </motion.section>
        )}

        {chapter === "world" && (
          <motion.section
            key="world"
            className="chapter-screen world-screen"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
          >
            <p className="eyebrow"><Sun size={15} /> CHAPTER 02 · OUR PLACE</p>
            <h2>Маленький мир <em>для двоих.</em></h2>
            <p className="section-intro">
              Здесь есть несколько особенных мест.
              <br />Выбери одно и загляни внутрь.
            </p>

      <World3D selectedPlace={selectedPlace} />

            <div className="place-grid">
              {places.map((place, index) => (
                <button
                  className={`place-card ${selectedPlace === index ? "selected" : ""}`}
                  key={place.name}
                  onClick={() => setSelectedPlace(index)}
                >
                  <span className="place-icon">{place.icon}</span>
                  <span className="place-name">{place.name}</span>
                  <span className="place-subtitle">{place.subtitle}</span>
                  <span className="place-open">Открыть <ArrowRight size={13} /></span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {selectedPlace !== null && (
                <motion.div
                  className="place-detail"
                  key={selectedPlace}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <span>{places[selectedPlace].icon}</span>
                  <div>
                    <h3>{places[selectedPlace].name}</h3>
                    <p>{places[selectedPlace].description}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button className="primary-button" onClick={nextChapter}>
              Для тебя есть письмо <ArrowRight size={17} />
            </button>
          </motion.section>
        )}

        {chapter === "letter" && (
          <motion.section
            key="letter"
            className="chapter-screen letter-screen"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
          >
            <p className="eyebrow"><LockKeyhole size={14} /> CHAPTER 03 · A SECRET LETTER</p>
            <h2>Несколько слов <em>от сердца.</em></h2>
            <p className="section-intro">
              Это письмо не нужно торопиться читать.
              <br />Открой его, когда захочешь.
            </p>

            <div className={`envelope-wrap ${letterOpened ? "opened" : ""}`}>
              <div className="letter-paper">
                <div className="paper-inner">
                  <span className="paper-date">ДЛЯ МОЕЙ МАДИНКИ</span>
                  <h3>Мадинка,</h3>
                  <p>
                    Я не хочу говорить громкие слова ради красивого момента.
                    Мне хочется, чтобы ты чувствовала моё отношение в обычных
                    днях — в заботе, внимании, уважении и поступках.
                  </p>
                  <p>
                    Я рад, что в моей жизни есть ты. Мне дороги наши разговоры,
                    наши улыбки и даже самые простые минуты рядом.
                  </p>
                  <p>
                    Я не знаю, сколько ещё красивых страниц ждёт нас впереди,
                    но хочу писать их вместе с тобой — честно, бережно и с теплом.
                  </p>
                  <p className="letter-ending">С теплом и нежностью,<br /><strong>твой Шыңғыс</strong> <span>♥</span></p>
                </div>
              </div>
              <div className="envelope">
                <div className="envelope-back" />
                <div className="envelope-front" />
                <div className="envelope-flap" />
                <div className="wax-seal"><Heart size={21} fill="currentColor" /></div>
              </div>
              {letterOpened && <div className="falling-petals" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${(i * 29) % 100}%`, animationDelay: `${(i % 6) * 0.45}s` }} />)}</div>}
            </div>

            {!letterOpened ? (
              <button className="primary-button" onClick={() => setLetterOpened(true)}>
                Открыть письмо <Heart size={16} />
              </button>
            ) : (
              <motion.div
                className="final-note"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Sparkles size={18} />
                <p>И это только начало нашей маленькой вселенной.</p>
                <button className="text-button" onClick={() => goTo("intro")}>
                  Вернуться в начало <ArrowRight size={14} />
                </button>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="footer">
        <button onClick={() => goTo("intro")} aria-label="На главную"><Heart size={14} /></button>
        <span>MADE WITH LOVE</span>
        <span className="footer-star">✦</span>
        <span>FOR MADINA</span>
      </footer>

      {chapter !== "intro" && (
        <button className="back-button" onClick={() => goTo(chapter === "letter" ? "world" : chapter === "world" ? "stars" : "intro")}>
          <ArrowLeft size={15} /> Назад
        </button>
      )}
    </main>
  );
}

export default App;
