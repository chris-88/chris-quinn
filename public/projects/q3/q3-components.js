/*
 * Behaviour for the live Q3 components on design.html. Each component is found by its
 * data-q3="<name>" attribute and wired on its own, so one broken component never stops the rest.
 * Logic copied from the repos where it matters (the shared scale from q3-website
 * src/lib/comparison.ts; the day and time picker from q3-interiors slot-picker.tsx). Nothing here
 * talks to any backend: where the product would save or send, the demo says so.
 */
;(() => {
  'use strict'
  const $ = (sel, root = document) => root.querySelector(sel)
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))

  const euro = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
  // q3-website src/lib/calculator/state.ts formatRange(): "€9,000 – €13,000".
  const range = (low, high) => `${euro.format(low)} – ${euro.format(high)}`

  /* q3-website src/lib/comparison.ts, sharedScale(): one scale for both ranges, with a margin of
     a quarter of their combined spread on each side. */
  function sharedScale(industry, q3) {
    const lo = Math.min(industry.low, q3.low)
    const hi = Math.max(industry.high, q3.high)
    const spread = hi - lo
    const margin = spread > 0 ? spread / 4 : Math.max(hi * 0.05, 1)
    const start = lo - margin
    const span = spread + 2 * margin
    const round = (n) => Math.round(n * 10) / 10
    const at = (r) => ({
      left: round(((r.low - start) / span) * 100),
      width: round(((r.high - r.low) / span) * 100),
    })
    return { industry: at(industry), q3: at(q3) }
  }

  const wire = {
    /* The comparison, with four sliders so the bars can be seen to move. */
    compare(root) {
      const inputs = Object.fromEntries($$('input[data-k]', root).map((i) => [i.dataset.k, i]))
      const outs = Object.fromEntries($$('output[data-k]', root).map((o) => [o.dataset.k, o]))
      const switchOff = $('[data-switch]', root)
      const draw = () => {
        let il = Number(inputs.il.value)
        let ih = Number(inputs.ih.value)
        let ql = Number(inputs.ql.value)
        let qh = Number(inputs.qh.value)
        if (il > ih) [il, ih] = [ih, il]
        if (ql > qh) [ql, qh] = [qh, ql]
        for (const [k, v] of Object.entries({ il: inputs.il.value, ih: inputs.ih.value, ql: inputs.ql.value, qh: inputs.qh.value }))
          if (outs[k]) outs[k].textContent = euro.format(Number(v))
        const s = sharedScale({ low: il, high: ih }, { low: ql, high: qh })
        $('[data-value="industry"]', root).textContent = range(il, ih)
        $('[data-value="q3"]', root).textContent = range(ql, qh)
        const bi = $('[data-bar="industry"]', root)
        const bq = $('[data-bar="q3"]', root)
        bi.style.left = `${s.industry.left}%`
        bi.style.width = `${s.industry.width}%`
        bq.style.left = `${s.q3.left}%`
        bq.style.width = `${s.q3.width}%`
        $('[data-single]', root).textContent = range(ql, qh)
        const same = il === ql && ih === qh
        $('[data-why]', root).textContent = same ? 'How we run your job' : 'How we keep the price down'
        const off = switchOff?.checked
        $('[data-with]', root).hidden = Boolean(off)
        $('[data-without]', root).hidden = !off
      }
      Object.values(inputs).forEach((i) => i.addEventListener('input', draw))
      switchOff?.addEventListener('change', draw)
      $('[data-reset]', root)?.addEventListener('click', () => {
        Object.values(inputs).forEach((i) => (i.value = i.defaultValue))
        draw()
      })
      draw()
    },

    /* Part toggles: ✓ when on, + when off, and the summary count. */
    parts(root) {
      const update = () => {
        const boxes = $$('input[type="checkbox"]', root)
        boxes.forEach((b) => {
          const mark = b.parentElement.querySelector('[data-mark]')
          if (mark) mark.textContent = b.checked ? '✓' : '+'
        })
        const on = boxes.filter((b) => b.checked).length
        const out = $('[data-count]', root)
        if (out) out.textContent = on === boxes.length ? 'all usual parts' : `${on} of ${boxes.length} usual parts`
      }
      root.addEventListener('change', update)
      update()
    },

    /* Several rooms: a counter per room type, eight rooms at most, a size once counted. */
    rooms(root) {
      const max = 8
      const rows = $$('[data-room]', root)
      const total = () => rows.reduce((n, r) => n + Number($('output', r).textContent), 0)
      const draw = () => {
        const full = total() >= max
        rows.forEach((r) => {
          const n = Number($('output', r).textContent)
          $('[data-less]', r).disabled = n === 0
          $('[data-more]', r).disabled = full
          $('[data-size]', r).hidden = n === 0
        })
        $('[data-total]', root).textContent = `${total()} of ${max} rooms`
      }
      rows.forEach((r) => {
        const out = $('output', r)
        $('[data-less]', r).addEventListener('click', () => {
          out.textContent = String(Math.max(0, Number(out.textContent) - 1))
          draw()
        })
        $('[data-more]', r).addEventListener('click', () => {
          if (total() < max) out.textContent = String(Number(out.textContent) + 1)
          draw()
        })
      })
      draw()
    },

    /* Size presets with "Use my own size". */
    sizes(root) {
      const toggle = $('[data-own-toggle]', root)
      const own = $('[data-own]', root)
      toggle.addEventListener('click', () => {
        const open = own.hidden
        own.hidden = !open
        toggle.setAttribute('aria-expanded', String(open))
        toggle.textContent = open ? 'Use a typical size instead' : 'Use my own size'
        if (open) $('input', own).focus()
      })
      const w = $('[data-w]', root)
      const l = $('[data-l]', root)
      const area = $('[data-area]', root)
      const calc = () => {
        const a = Number(w.value) * Number(l.value)
        area.textContent = a > 0 ? `About ${Math.round(a * 10) / 10} m²` : ''
      }
      w.addEventListener('input', calc)
      l.addEventListener('input', calc)
    },

    /* Fields with their error states: a small form that checks on submit, as the apps do. */
    fields(root) {
      const form = $('form', root)
      const rules = {
        name: (v) => (v.trim().length >= 2 ? '' : 'Enter your name.'),
        email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
        phone: (v) => (/^[+\d][\d\s()-]{6,}$/.test(v.trim()) ? '' : 'Enter the number we should ring, like 087 123 4567.'),
        location: (v) => (v.trim() ? '' : 'Enter your town or Eircode.'),
      }
      const check = (input) => {
        const rule = rules[input.name]
        if (!rule) return ''
        const msg = rule(input.value)
        input.setAttribute('aria-invalid', String(Boolean(msg)))
        const err = document.getElementById(`${input.id}-error`)
        if (err) err.textContent = msg
        return msg
      }
      form.addEventListener('submit', (e) => {
        e.preventDefault()
        const inputs = $$('input', form)
        const bad = inputs.filter((i) => check(i))
        const done = $('[data-done]', root)
        if (bad.length) {
          bad[0].focus()
          done.textContent = ''
        } else done.textContent = 'All answers are fine. The product would save the enquiry now.'
      })
      $$('input', form).forEach((i) =>
        i.addEventListener('input', () => {
          if (i.getAttribute('aria-invalid') === 'true') check(i)
        }),
      )
    },

    /* The day and time picker (slot-picker.tsx), with a sample week. */
    timepicker(root) {
      const button = $('[data-book]', root)
      const status = $('[data-status]', root)
      buildPicker(root, button, { disableEmpty: true })
      root.addEventListener('click', (e) => {
        if (e.target.closest('.q3-day, .q3-time')) status.textContent = ''
      })
      button.addEventListener('click', () => {
        if (button.dataset.slot) status.textContent = `The product would now book ${button.dataset.long}.`
      })
    },

    /* The booking form: Project, Details, Time, then the booked page. */
    booking(root) {
      const steps = $$('[data-step]', root)
      const show = (name) => {
        steps.forEach((s) => (s.hidden = s.dataset.step !== name))
        const heading = $(`[data-step="${name}"] h3`, root)
        heading?.focus()
      }
      // Project: the follow-up shows under the chosen card.
      root.addEventListener('change', (e) => {
        if (e.target.name === 'project') {
          $$('[data-follow]', root).forEach((f) => (f.hidden = f.dataset.follow !== e.target.value))
          $('#bk-project-error').textContent = ''
        }
      })
      $('[data-go="details"]', root).addEventListener('click', () => {
        const chosen = $('input[name="project"]:checked', root)
        const town = $('#bk-town')
        let ok = true
        $('#bk-project-error').textContent = chosen ? '' : 'Choose the kind of project.'
        if (!chosen) ok = false
        const townMsg = town.value.trim() ? '' : 'Enter your town or Eircode.'
        $('#bk-town-error').textContent = townMsg
        town.setAttribute('aria-invalid', String(Boolean(townMsg)))
        if (townMsg) ok = false
        if (!ok) {
          ;(chosen ? town : $('input[name="project"]', root)).focus()
          return
        }
        $('[data-recap]', root).textContent = `Call · ${chosen.dataset.label} · ${town.value.trim()}`
        show('details')
      })
      $$('[data-go="project"]', root).forEach((b) => b.addEventListener('click', () => show('project')))
      $('[data-go="time"]', root).addEventListener('click', () => {
        const fields = [
          ['bk-name', (v) => (v.trim().length >= 2 ? '' : 'Enter your name.')],
          ['bk-email', (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.')],
          ['bk-phone', (v) => (/^[+\d][\d\s()-]{6,}$/.test(v.trim()) ? '' : 'Enter the number we should ring.')],
        ]
        let first = null
        fields.forEach(([id, rule]) => {
          const input = document.getElementById(id)
          const msg = rule(input.value)
          input.setAttribute('aria-invalid', String(Boolean(msg)))
          document.getElementById(`${id}-error`).textContent = msg
          if (msg && !first) first = input
        })
        if (first) {
          first.focus()
          return
        }
        $('[data-ring-line]', root).textContent = `We’ll ring you on ${$('#bk-phone').value.trim()}.`
        show('time')
      })
      root.querySelector('form').addEventListener('submit', (e) => e.preventDefault())
      const bookBtn = $('[data-book]', root)
      const timeError = $('[data-time-error]', root)
      const pickerBox = $('[data-picker]', root)
      const pickerOpts = {
        empty: 'Book call',
        onPick: (c) => {
          timeError.textContent = ''
          $$('input[name="suggested"]', root).forEach((r) => {
            r.checked = r.dataset.day === c.day && r.dataset.time === c.time
          })
        },
      }
      let picker = buildPicker(pickerBox, bookBtn, pickerOpts)
      root.addEventListener('change', (e) => {
        if (e.target.name === 'suggested') {
          timeError.textContent = ''
          picker.choose(e.target.dataset.day, e.target.dataset.time)
        }
      })
      const more = $('[data-more-times]', root)
      more.addEventListener('click', () => {
        const open = pickerBox.hidden
        pickerBox.hidden = !open
        more.setAttribute('aria-expanded', String(open))
        more.textContent = open ? 'Hide other times' : 'See more times'
      })
      bookBtn.addEventListener('click', () => {
        if (!bookBtn.dataset.slot) {
          timeError.textContent = 'Choose a time for your call.'
          $('input[name="suggested"]', root).focus()
          return
        }
        bookBtn.textContent = 'Confirming your appointment…'
        bookBtn.setAttribute('aria-busy', 'true')
        $('[data-status]', root).textContent = 'Confirming your appointment…'
        window.setTimeout(() => {
          bookBtn.removeAttribute('aria-busy')
          $('[data-when]', root).textContent = bookBtn.dataset.long
          $('[data-who]', root).textContent = `Pat will ring you on ${$('#bk-phone').value.trim()}.`
          $('[data-status]', root).textContent = 'Your call is booked'
          show('booked')
        }, 900)
      })
      $('[data-restart]', root).addEventListener('click', () => {
        root.querySelector('form')?.reset()
        $$('[aria-invalid]', root).forEach((i) => i.setAttribute('aria-invalid', 'false'))
        $$('.q3-error', root).forEach((e) => (e.textContent = ''))
        $$('[data-follow]', root).forEach((f) => (f.hidden = true))
        picker = buildPicker(pickerBox, bookBtn, pickerOpts)
        pickerBox.hidden = true
        more.setAttribute('aria-expanded', 'false')
        more.textContent = 'See more times'
        show('project')
      })
    },

    /* Settings: a fold with a wording block, Save and Reset. */
    settings(root) {
      const area = $('textarea', root)
      const err = $('[data-error]', root)
      const saved = $('[data-saved]', root)
      const summary = $('[data-summary]', root)
      const original = area.defaultValue
      $('[data-save]', root).addEventListener('click', () => {
        const v = area.value.trim()
        const msg = v.length < 3 ? 'Write at least 3 characters.' : v.length > 600 ? 'Keep it to 600 characters.' : ''
        err.textContent = msg
        area.setAttribute('aria-invalid', String(Boolean(msg)))
        if (msg) {
          area.focus()
          saved.hidden = true
          return
        }
        saved.hidden = false
        summary.textContent = v === original ? 'Default' : 'Changed'
      })
      $('[data-reset]', root).addEventListener('click', () => {
        area.value = original
        err.textContent = ''
        area.setAttribute('aria-invalid', 'false')
        saved.hidden = true
        summary.textContent = 'Default'
      })
    },

    /* The four qualifying questions (q3-website page.ts questionView), with the live wording. */
    questions(root) {
      const QUESTIONS = [
        ['Where is the home?', ['Dublin', 'Meath', 'Kildare', 'Wicklow', 'Somewhere else']],
        ['Whose home is it?', ['I own it', 'I’m buying it', 'It’s a family member’s', 'I rent it']],
        ['When would you like the work to start?', ['As soon as possible', 'In the next 3 months', 'In 3 to 6 months', 'More than 6 months away', 'I’m only looking at prices for now']],
        ['Is the range you saw about what you planned to spend?', ['Yes, about that', 'It’s more than I planned, but I could get there', 'I haven’t set a budget yet', 'It’s a lot more than I can spend']],
      ]
      const box = $('[data-question]', root)
      const picked = []
      let i = 0
      let busy = false
      const make = (tag, cls, text) => {
        const n = document.createElement(tag)
        if (cls) n.className = cls
        if (text) n.textContent = text
        return n
      }
      const draw = (focus) => {
        box.replaceChildren()
        if (i >= QUESTIONS.length) {
          const done = make('div', 'q3-col')
          done.append(
            make('p', 'q3-title', 'The product now opens the yes page or the no page.'),
            make('p', 'q3-muted', 'The backend decides from the four answers and stores them with the calculation.'),
          )
          const again = make('button', 'q3-quiet-link', 'Start the questions again')
          again.type = 'button'
          again.addEventListener('click', () => {
            i = 0
            picked.length = 0
            draw(true)
          })
          done.append(again)
          box.append(done)
          if (focus) again.focus()
          return
        }
        const [label, answers] = QUESTIONS[i]
        const head = make('div', 'q3-col')
        head.style.gap = '4px'
        const h = make('h3', 'q3-section', label)
        h.id = 'qq-heading'
        h.tabIndex = -1
        head.append(make('p', 'q3-sm q3-muted', `${i + 1} of ${QUESTIONS.length}`), h)
        const list = make('ul', 'q3-col')
        list.setAttribute('aria-labelledby', 'qq-heading')
        answers.forEach((a, k) => {
          const li = make('li')
          const b = make('button', 'q3-card', a)
          b.type = 'button'
          b.setAttribute('aria-pressed', String(picked[i] === k))
          if (busy) b.disabled = true
          b.addEventListener('click', () => {
            if (busy) return
            picked[i] = k
            if (i < QUESTIONS.length - 1) {
              i += 1
              draw(true)
              return
            }
            busy = true
            draw(false)
            window.setTimeout(() => {
              busy = false
              i = QUESTIONS.length
              draw(true)
            }, 900)
          })
          li.append(b)
          list.append(li)
        })
        box.append(head, list)
        if (busy) {
          const wait = make('p', 'q3-muted', 'One moment…')
          wait.setAttribute('role', 'status')
          box.append(wait)
        }
        const back = make('button', 'q3-quiet-link', 'Back')
        back.type = 'button'
        back.style.alignSelf = 'flex-start'
        back.addEventListener('click', () => {
          if (busy) return
          i = Math.max(0, i - 1)
          draw(true)
        })
        box.append(back)
        if (focus) h.focus()
      }
      draw(false)
    },

    /* The yes page's question about Meta (q3-website next-step.astro and funnel-page.ts). */
    consent(root) {
      const panel = $('[data-panel]', root)
      const said = $('[data-said]', root)
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-choice]')
        if (b) {
          panel.hidden = true
          said.textContent =
            b.dataset.choice === 'yes'
              ? 'Hidden. The product would keep "yes" on the device and load the pixel now.'
              : 'Hidden. The product would keep "no" on the device and load nothing.'
          const again = document.createElement('button')
          again.type = 'button'
          again.className = 'q3-quiet-link'
          again.textContent = 'Show it again'
          again.addEventListener('click', () => {
            panel.hidden = false
            said.textContent = ''
            $('[data-choice]', panel).focus()
          })
          said.append(' ', again)
          again.focus()
        }
      })
    },

    /* Q3 Estimates stepper: minus, plus, or type; settles back to the last good number. */
    stepper(root) {
      const input = $('input', root)
      const min = Number(input.min)
      const max = Number(input.max)
      let value = Number(input.value)
      const less = $('[data-less]', root)
      const more = $('[data-more]', root)
      const set = (v) => {
        value = Math.min(max, Math.max(min, v))
        input.value = String(value)
        less.disabled = value <= min
        more.disabled = value >= max
      }
      less.addEventListener('click', () => set(value - 1))
      more.addEventListener('click', () => set(value + 1))
      input.addEventListener('input', () => {
        const n = Number(input.value)
        if (input.value.trim() !== '' && Number.isInteger(n) && n >= min && n <= max) {
          value = n
          less.disabled = value <= min
          more.disabled = value >= max
        }
      })
      input.addEventListener('blur', () => set(value))
      set(value)
    },

    /* Q3 Estimates scope list: tick to keep, edit, remove, add. */
    scope(root) {
      const list = $('ul', root)
      const badge = $('[data-to-check]', root)
      const draw = () => {
        const n = $$('li.is-suggested', list).length
        badge.hidden = n === 0
        badge.textContent = `${n} to check`
        $$('li', list).forEach((li, i) => {
          $$('[data-line-no]', li).forEach((s) => (s.textContent = String(i + 1)))
        })
      }
      const confirm = (li) => {
        if (!li.classList.contains('is-suggested')) return
        li.classList.remove('is-suggested')
        $('[data-suggest-note]', li)?.remove()
        $('input[type="checkbox"]', li).checked = true
        draw()
      }
      list.addEventListener('change', (e) => {
        const li = e.target.closest('li')
        if (e.target.type === 'checkbox' && e.target.checked) confirm(li)
      })
      list.addEventListener('input', (e) => {
        if (e.target.type === 'text') confirm(e.target.closest('li'))
      })
      list.addEventListener('click', (e) => {
        const b = e.target.closest('[data-remove]')
        if (!b) return
        const li = b.closest('li')
        const next = li.nextElementSibling || li.previousElementSibling
        li.remove()
        draw()
        ;($('input[type="text"]', next || root) || $('[data-add-input]', root)).focus()
      })
      const add = $('[data-add-input]', root)
      const addLine = () => {
        const text = add.value.trim().slice(0, 300)
        if (!text) return
        const tpl = $('template', root)
        const li = tpl.content.firstElementChild.cloneNode(true)
        $('input[type="text"]', li).value = text
        list.append(li)
        add.value = ''
        draw()
      }
      $('[data-add]', root).addEventListener('click', addLine)
      add.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          addLine()
        }
      })
      draw()
    },

    /* Q3 Estimates three options: choose, confirm in place, then the quote. */
    options(root) {
      const cards = $('[data-cards]', root)
      const confirmBox = $('[data-confirm]', root)
      const quote = $('[data-quote]', root)
      let lastButton = null
      root.addEventListener('click', (e) => {
        const choose = e.target.closest('[data-choose]')
        if (choose) {
          lastButton = choose
          const { name, price } = choose.dataset
          $('[data-confirm-title]', root).textContent = `Choose ${name} for ${price}?`
          $('[data-send]', root).textContent = `Send: I choose ${name}`
          $('[data-send]', root).dataset.name = name
          cards.hidden = true
          confirmBox.hidden = false
          $('[data-confirm-title]', root).focus()
          return
        }
        if (e.target.closest('[data-back]')) {
          confirmBox.hidden = true
          cards.hidden = false
          lastButton?.focus()
          return
        }
        const send = e.target.closest('[data-send]')
        if (send) {
          confirmBox.hidden = true
          quote.hidden = false
          $('[data-quote-name]', root).textContent = `Quote: ${send.dataset.name}`
          $('[data-quote-title]', root).focus()
          return
        }
        if (e.target.closest('[data-again]')) {
          quote.hidden = true
          cards.hidden = false
          $('[data-choose]', root).focus()
        }
      })
    },

    /* Q3 Estimates credit ring: the arc empties towards 12 o'clock as estimates are sent. */
    ring(root) {
      const slider = $('input[type="range"]', root)
      const arc = $('.q3-ring-arc', root)
      const num = $('[data-left]', root)
      const link = $('.q3-ring', root)
      const R = 22
      const C = 2 * Math.PI * R
      const total = Number(slider.max)
      const draw = () => {
        const left = Number(slider.value)
        const f = total ? left / total : 0
        const drawn = f * C
        const tone = f > 0.5 ? 'green' : f > 0.2 ? 'amber' : 'red'
        arc.setAttribute('stroke', `var(--q3-ring-${tone})`)
        arc.setAttribute('stroke-dasharray', `${drawn} ${C}`)
        arc.setAttribute('stroke-dashoffset', String(-(C - drawn)))
        num.textContent = String(left)
        link.setAttribute('aria-label', `${left} estimates left. Open Credit`)
        $('[data-tone]', root).textContent = tone
      }
      slider.addEventListener('input', draw)
      draw()
    },
  }

  /* A sample fortnight of free times; the product reads them from the diary. */
  const SAMPLE = [
    ['2026-12-14', ['09:00', '09:30', '11:00', '14:30']],
    ['2026-12-15', ['10:00', '12:30', '15:00']],
    ['2026-12-16', ['09:30', '11:30', '13:00', '16:00', '16:30']],
    ['2026-12-17', ['10:30', '14:00']],
    ['2026-12-18', ['09:00', '10:00', '11:00', '12:00']],
    ['2026-12-21', ['09:30', '15:30']],
    ['2026-12-22', ['11:00', '12:00', '14:00']],
  ]
  /* Draws the day chips and the times for the chosen day. `opts.empty` is the button's label
     with no time chosen (disabled when `opts.disableEmpty`); `opts.onPick` hears each choice.
     Returns choose(day, time) so suggested times can drive the same button. */
  function buildPicker(root, button, opts = {}) {
    const empty = opts.empty || 'Choose a time'
    const days = $('[data-days]', root)
    const times = $('[data-times]', root)
    const legend = $('[data-time-legend]', root)
    const fmt = (iso, o) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IE', { timeZone: 'UTC', ...o })
    let day = SAMPLE[0][0]
    let chosen = null
    const paintButton = () => {
      if (!button) return
      button.disabled = Boolean(opts.disableEmpty) && !chosen
      if (chosen) {
        const short = `${fmt(chosen.day, { weekday: 'short' })} ${fmt(chosen.day, { day: 'numeric', month: 'short' })}, ${chosen.time}`
        button.textContent = `Book call · ${short}`
        button.dataset.slot = `${chosen.day}T${chosen.time}`
        button.dataset.long = `${fmt(chosen.day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${chosen.time}`
      } else {
        button.textContent = empty
        delete button.dataset.slot
      }
    }
    const paint = () => {
      days.replaceChildren(
        ...SAMPLE.map(([iso]) => {
          const li = document.createElement('li')
          const b = document.createElement('button')
          b.type = 'button'
          b.className = 'q3-day'
          b.setAttribute('aria-pressed', String(iso === day))
          b.setAttribute('aria-label', fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }))
          const w = document.createElement('span')
          w.className = 'q3-day-week'
          w.textContent = fmt(iso, { weekday: 'short' })
          const d = document.createElement('span')
          d.className = 'q3-medium'
          d.textContent = fmt(iso, { day: 'numeric', month: 'short' })
          b.append(w, d)
          b.addEventListener('click', () => {
            day = iso
            paint()
          })
          li.append(b)
          return li
        }),
      )
      legend.textContent = `Time on ${fmt(day, { weekday: 'long', day: 'numeric', month: 'long' })}`
      const list = SAMPLE.find(([iso]) => iso === day)[1]
      times.replaceChildren(
        ...list.map((t) => {
          const b = document.createElement('button')
          b.type = 'button'
          b.className = 'q3-time'
          b.textContent = t
          const on = chosen && chosen.day === day && chosen.time === t
          b.setAttribute('aria-pressed', String(Boolean(on)))
          b.addEventListener('click', () => {
            chosen = { day, time: t }
            paint()
            paintButton()
            opts.onPick?.(chosen)
          })
          return b
        }),
      )
    }
    paint()
    paintButton()
    return {
      choose(d, t) {
        chosen = { day: d, time: t }
        day = d
        paint()
        paintButton()
      },
    }
  }

  function boot() {
    $$('[data-q3]').forEach((root) => {
      const fn = wire[root.dataset.q3]
      if (!fn) return
      try {
        fn(root)
      } catch (err) {
        console.warn(`Q3 component "${root.dataset.q3}" did not start`, err)
      }
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
