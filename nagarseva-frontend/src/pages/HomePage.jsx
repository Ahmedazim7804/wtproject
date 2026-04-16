import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import HeroTypewriterGlitch from "../components/HeroTypewriterGlitch";
import NavBar from "../components/NavBar";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export default function HomePage() {
  return (
    <>
      <NavBar />
      <section className="relative overflow-hidden bg-gradient-to-b from-ns-orangeLight via-white to-ns-bgAlt">
        <Motion.div
          className="pointer-events-none absolute -left-24 top-8 h-72 w-72 rounded-full bg-ns-orange/20 blur-3xl"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <Motion.div
          className="pointer-events-none absolute right-0 top-32 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl"
          animate={{ x: [0, -35, 0], y: [0, -28, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-2 md:py-24">
          <Motion.div {...fadeUp}>
            <span className="inline-flex items-center rounded-full bg-ns-orangeMid px-4 py-1 text-xs font-semibold text-amber-900">
              1,240+ issues reported this month
            </span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] text-ns-text md:text-6xl">
              See a problem?
              <br />
              <span className="text-ns-orange">
                <HeroTypewriterGlitch
                  words={["Report", "Raise", "Track", "Fix"]}
                  className="mr-2"
                />
                it in 30 seconds.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ns-textMuted">
              Potholes, broken streetlights, overflowing garbage. Snap a photo and
              help your community push issues to resolution.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="ns-btn-primary px-6 py-3">
                + Report an Issue
              </Link>
              <Link to="/feed" className="ns-btn-outline px-6 py-3">
                Browse Issues →
              </Link>
            </div>
          </Motion.div>

          <Motion.div {...fadeUp} className="space-y-3">
            {[
              {
                urgent: true,
                tag: "🕳️ Pothole",
                time: "2h ago",
                title: "Large pothole near Laxmi Nagar Metro Gate 2",
                body: "2-feet wide, caused accidents this week. Very dangerous at night.",
              },
              {
                urgent: false,
                tag: "💡 Streetlight",
                time: "1d ago",
                title: "5 streetlights out on Rohini Sector 9 main road",
                body: "Entire stretch dark after 8pm. Women feel unsafe.",
              },
            ].map((item) => (
              <Motion.div
                key={item.title}
                className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-soft backdrop-blur-xl"
                whileHover={{ y: -6, scale: 1.01 }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex gap-2">
                    {item.urgent ? (
                      <span className="ns-badge bg-red-100 text-red-700">🚨 Urgent</span>
                    ) : null}
                    <span className="ns-badge bg-ns-orangeLight text-ns-orange">{item.tag}</span>
                  </div>
                  <span className="text-xs text-ns-subtle">{item.time}</span>
                </div>
                <div className="text-sm font-semibold">{item.title}</div>
                <div className="mt-1 text-sm text-ns-textMuted">{item.body}</div>
              </Motion.div>
            ))}
          </Motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Motion.div {...fadeUp} className="mb-10 text-center">
          <h2 className="font-display text-4xl font-bold">How it works</h2>
          <p className="mt-2 text-ns-textMuted">Three steps. No bureaucracy. Just action.</p>
        </Motion.div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["📸", "Snap & Report", "Take a photo, pick category and location, and submit."],
            ["👥", "Community Upvotes", "Citizens verify and upvote to raise priority."],
            ["✅", "Track Status", "Follow every issue from reported to fixed."],
          ].map(([icon, title, body]) => (
            <Motion.div key={title} {...fadeUp} className="ns-card">
              <div className="text-4xl">{icon}</div>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-ns-textMuted">{body}</p>
            </Motion.div>
          ))}
        </div>
      </section>

      <section className="bg-ns-bgAlt px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <Motion.div {...fadeUp} className="mb-10 text-center">
            <h2 className="font-display text-4xl font-bold">What can you report?</h2>
            <p className="mt-2 text-ns-textMuted">Any civic issue that affects your daily life.</p>
          </Motion.div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["🕳️", "Pothole"],
              ["💡", "Broken Light"],
              ["🗑️", "Garbage"],
              ["💧", "Water Leak"],
              ["🌳", "Fallen Tree"],
              ["🚧", "Damaged Road"],
              ["🚰", "No Water"],
              ["📢", "Other"],
            ].map(([icon, label]) => (
              <Motion.div
                key={label}
                whileHover={{ y: -4 }}
                className="rounded-xl border border-ns-border bg-white px-4 py-5 text-center"
              >
                <div className="text-3xl">{icon}</div>
                <div className="mt-2 text-sm font-semibold">{label}</div>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ns-text px-6 py-20 text-center">
        <h2 className="font-display text-4xl font-bold text-white">Your city needs your voice.</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-300">
          Stop scrolling past problems. Start fixing them.
        </p>
        <Link to="/register" className="ns-btn-primary mt-8 px-7 py-3">
          Get Started Free →
        </Link>
      </section>
    </>
  );
}
