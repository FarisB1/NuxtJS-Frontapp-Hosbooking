import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui';
import { AppLogo } from './AppLogo';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ROUTES } from '@/config';
import { cn } from '@/lib';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks';

const languageMap = {
    en: { label: 'English', code: 'gb' },
    de: { label: 'Deutsch', code: 'de' },
    es: { label: 'Español', code: 'es' },
    hr: { label: 'Hrvatski', code: 'hr' },
    it: { label: 'Italiano', code: 'it' },
} as const;
type LocaleKey = keyof typeof languageMap;

function normalizeLang(raw: string | null | undefined): LocaleKey {
    const base = (raw ?? 'en').split('-')[0].toLowerCase();
    return (Object.keys(languageMap) as LocaleKey[]).includes(base as LocaleKey)
        ? (base as LocaleKey)
        : 'en';
}

export function AppHeader() {
    const { t, i18n } = useTranslation();
    const [selectedLang, setSelectedLang] = useState<LocaleKey>('en');
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // cart
    const { mappedItems, setOpen } = useCart();
    const cartCount = mappedItems.length;

    // show cart only on /house pages and when there are items
    const isHousePage = location.pathname.startsWith('/house');
    const showCart = isHousePage && cartCount > 0;

    useEffect(() => {
        const stored = normalizeLang(localStorage.getItem('i18nextLng'));
        if (normalizeLang(i18n.language) !== stored) i18n.changeLanguage(stored);
        setSelectedLang(stored);

        const onScroll = () => setScrolled(window.scrollY > 4);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const changeLanguage = (lng: LocaleKey) => {
        i18n.changeLanguage(lng);
        localStorage.setItem('i18nextLng', lng);
        setSelectedLang(lng);
    };
    const currentLang = useMemo(() => languageMap[selectedLang] ?? languageMap.en, [selectedLang]);

    return (
        <motion.header
            className={cn(
                'bg-blur-surface sticky top-0 z-50 border-b transition-all mb-3',
                scrolled
                    ? 'border-border/80 shadow-[0_6px_20px_-12px_rgba(0,0,0,.25)]'
                    : 'border-transparent shadow-none',
            )}
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}>
            <div className="mx-auto grid h-14 w-full max-w-7xl grid-cols-3 items-center px-4 md:px-8">
                {/* Left: Logo */}
                <div className="flex items-center gap-3">
                    <Link to="/" replace aria-label="Home">
                        <AppLogo />
                    </Link>
                </div>

                {/* Center: CTA (md+) */}
                <div className="hidden items-center justify-center md:flex">
                    <Button
                        size="sm"
                        onClick={() => navigate(ROUTES.check)}
                        aria-label={t('bookingSwitcher.titleHave')}
                        className={cn(
                            'h-10 rounded-full px-6 font-semibold md:h-9 md:px-5',
                            'bg-primary text-primary-foreground',
                            'ring-primary/20 shadow-[0_8px_22px_-10px_var(--color-ring)] ring-1',
                            'transition-all hover:translate-y-[-1px] active:translate-y-0',
                            'bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-primary)85%,white_15%),var(--color-primary))]',
                        )}
                    >
                        <span className="tracking-tight">{t('bookingSwitcher.titleHave')}</span>
                    </Button>
                </div>

                {/* Right: mobile CTA + (conditional) cart + language */}
                <div className="xs:gap-2 col-start-3 flex items-center justify-end gap-1.5">
                    {/* Mobile CTA */}
                    <Button
                        size="sm"
                        onClick={() => navigate(ROUTES.check)}
                        aria-label={t('bookingSwitcher.tabHaveShort')}
                        className="bg-primary text-primary-foreground ring-primary/20 h-9 rounded-full px-3 shadow-sm ring-1 md:hidden"
                    >
                        {t('bookingSwitcher.tabHaveShort')}
                    </Button>

                    {/* 🛒 Cart (only on /house and > 0 items) */}
                    {showCart && (
                        <CartButton
                            count={cartCount}
                            onClick={() => setOpen(true)}
                            ariaLabel={t('cart.open', 'Open cart')}
                        />
                    )}

                    {/* Language */}
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger
                            aria-label={t('menu.myBooking')}
                            className={cn(
                                'flex items-center gap-2 rounded-full text-sm',
                                'border-input bg-background text-foreground border px-3 py-1.5',
                                'hover:bg-muted data-[state=open]:bg-muted transition',
                                'transition-transform hover:scale-[1.02]',
                            )}
                        >
                            <div className="relative h-5 w-5">
                                <img
                                    src={`https://flagcdn.com/w40/${currentLang.code}.png`}
                                    alt={selectedLang}
                                    className="border-muted absolute inset-0 h-full w-full rounded-full border object-cover"
                                />
                            </div>
                            <span className="hidden sm:inline">{currentLang.label}</span>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            align="end"
                            className="bg-popover text-popover-foreground border-border rounded-md border shadow-xl"
                        >
                            {(
                                Object.entries(languageMap) as [
                                    LocaleKey,
                                    (typeof languageMap)[LocaleKey],
                                ][]
                            ).map(([langKey, { label, code }]) => (
                                <DropdownMenuItem
                                    key={langKey}
                                    onClick={() => changeLanguage(langKey)}
                                >
                                    <span className="flex items-center gap-2">
                                        <div className="relative h-5 w-5">
                                            <img
                                                src={`https://flagcdn.com/w40/${code}.png`}
                                                alt={label}
                                                className="border-muted absolute inset-0 h-full w-full rounded-full border object-cover"
                                            />
                                        </div>
                                        {label}
                                    </span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </motion.header>
    );
}

function CartButton({
    count,
    onClick,
    ariaLabel,
}: {
    count: number;
    onClick: () => void;
    ariaLabel?: string;
}) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel ?? 'Open cart'}
            className={cn(
                'relative inline-flex items-center justify-center',
                'border-input bg-background text-foreground h-9 w-9 rounded-full border',
                'hover:bg-muted focus-visible:ring-ring/60 transition focus:outline-none focus-visible:ring-2',
            )}
            whileTap={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        >
            <ShoppingCart className="h-5 w-5" />
            <AnimatePresence>
                {count > 0 && (
                    <motion.span
                        key={count}
                        initial={{ scale: 0, opacity: 0, y: -2 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.6, opacity: 0, y: -2 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                        className={cn(
                            'absolute -top-1.5 -right-1.5 h-[18px] min-w-[18px]',
                            'text-primary-foreground rounded-full px-1.5 text-[11px] leading-[18px] font-bold',
                            'bg-primary ring-primary/40 text-center shadow-sm ring-1',
                        )}
                    >
                        {count > 99 ? '99+' : count}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
}
