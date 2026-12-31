import { Link } from 'react-router-dom';
import Logo from './Logo';
import { PUBLIC_ROUTES } from '@/constants/routes';

const COLUMNS: { title: string; mobileTitle?: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Candidates',
    links: [
      { label: 'Find jobs', to: PUBLIC_ROUTES.FIND_JOBS },
      { label: 'Create a profile', to: PUBLIC_ROUTES.REGISTER },
      { label: 'How interviews work', to: PUBLIC_ROUTES.FAQ },
    ],
  },
  {
    title: 'Employers',
    mobileTitle: 'Company',
    links: [
      { label: 'Post a job', to: PUBLIC_ROUTES.REGISTER },
      { label: 'Register your company', to: PUBLIC_ROUTES.REGISTER },
      { label: 'Talk to us', to: PUBLIC_ROUTES.CONTACT },
    ],
  },
  {
    title: 'HIREDEX',
    links: [
      { label: 'About us', to: PUBLIC_ROUTES.ABOUT },
      { label: 'Companies', to: PUBLIC_ROUTES.COMPANIES },
      { label: 'Help and FAQs', to: PUBLIC_ROUTES.FAQ },
      { label: 'Contact', to: PUBLIC_ROUTES.CONTACT },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="surface-dark border-t border-border">
      <div className="container py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Logo size="md" />
            <p className="mt-4 max-w-xs text-sm text-secondary-foreground">
              Companies are verified before they hire. Candidates interview with AI and get scored on the same criteria.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className={col.title === 'HIREDEX' ? 'col-span-2 md:col-span-1' : undefined}>
              <h4 className="text-sm font-medium text-foreground">
                {col.mobileTitle ? (
                  <>
                    <span className="md:hidden">{col.mobileTitle}</span>
                    <span className="hidden md:inline">{col.title}</span>
                  </>
                ) : (
                  col.title
                )}
              </h4>
              <ul className={col.title === 'HIREDEX' ? 'mt-4 grid grid-cols-2 gap-x-6 gap-y-3 md:block md:space-y-3' : 'mt-4 space-y-3'}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-secondary-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} HIREDEX</p>
        </div>
      </div>
    </footer>
  );
}
