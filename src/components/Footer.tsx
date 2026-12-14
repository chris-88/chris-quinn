import { CommandLine } from '@/components/CommandLine'
import { site } from '@/config/site'

interface Props {
  onPlay: () => void
}

export function Footer({ onPlay }: Props) {
  const links = [
    { label: 'GitHub', href: site.links.github },
    { label: 'LinkedIn', href: site.links.linkedin },
    { label: 'Email', href: site.links.email ? `mailto:${site.links.email}` : undefined },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href))

  return (
    <footer className="mt-16 pb-[max(3rem,env(safe-area-inset-bottom))] lg:mt-24">
      <CommandLine onPlay={onPlay} />

      <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="text-ink-2">© {site.year} Chris Quinn. Built because I could.</p>
          {links.length > 0 && (
            <ul className="flex gap-4">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer me'}
                    className="inline-flex min-h-10 items-center text-hue underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-hue-hover"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-ink-3">
          No cookies and no tracking. Version {site.build.version}, build{' '}
          <code className="font-mono text-[0.9em]">{site.build.sha}</code>.
        </p>
      </div>
    </footer>
  )
}
