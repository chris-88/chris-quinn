/** The first lines of the page: Chris's own greeting, then who he is and what this is. Quiet, no entrance. */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="pt-[max(3rem,env(safe-area-inset-top))] lg:pt-24">
      <h1 id="hero-heading" className="font-display text-display font-semibold text-ink">
        Hello, internet.
      </h1>
      <p className="mt-6 max-w-[40rem] text-lg text-pretty text-ink-2">
        I’m Chris, and this is my playground. It’s not a portfolio. I build things to find out what happens
        when an idea becomes code, and most of them stay unfinished. The one below is a game.
      </p>
    </section>
  )
}
