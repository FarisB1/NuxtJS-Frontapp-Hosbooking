import { useEffect, useMemo, useState } from 'react';
import { useDomain, usePageTitle } from '@/hooks';
import { getHomeData, HomeAmenity, HomeImage } from '@/api';
import { useTranslation } from 'react-i18next';
import { AmenitiesCloud, BookingEntrySwitcher, Hero, SmoothCarousel } from '@/components/home';

export default function Home() {
    usePageTitle('pageTitle.home');
    const { t } = useTranslation();

    const [amenities, setAmenities] = useState<HomeAmenity[]>([]);
    const [images, setImages] = useState<HomeImage[]>([]);
    const [loading, setLoading] = useState(true);
    const { domain } = useDomain();

    useEffect(() => {
        let mounted = true;
        (async () => {
            const res = await getHomeData();
            if (!mounted) return;
            if (res.success) {
                const fetchedAmenities = res.data?.aminities ?? res.data?.aminities ?? [];
                setAmenities(fetchedAmenities);
                setImages(res.data?.images ?? []);
            }
            setLoading(false);
        })();
        return () => {
            mounted = false;
        };
    }, []);

    const heroImage = useMemo(() => images?.[0]?.file, [images]);

    if (!domain) return null;

    const { companyName, homeDescription } = domain;

    const descriptionParagraphs = (homeDescription ?? '')
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);

    return (
        <>
            <Hero
                backgroundUrl={heroImage}
                title={t('bookingSwitcher.titleWant')}
                subtitle={t('bookingSwitcher.subtitleWant')}
            >
                {/* add bottom spacing just on the hero content */}
                <div className="smb-8">
                    <BookingEntrySwitcher emphasis />
                </div>
            </Hero>

            {!!images.length && (
                <section className="relative mx-auto mt-12 w-full px-4 sm:mt-16 sm:px-6 lg:px-0">
                    <div className="mb-5 sm:mb-7">
                        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                            {t('home.galleryTitle')}
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                            {t('home.gallerySubtitle')}
                        </p>
                    </div>
                    <SmoothCarousel images={images} />
                </section>
            )}

            <section className="relative mx-auto mt-12 w-full px-4 sm:mt-16 sm:px-6 lg:px-8">
                <div className="mb-5 sm:mb-7">
                    <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                        {t('home.amenitiesTitle')}
                    </h2>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        {t('home.amenitiesSubtitle')}
                    </p>
                </div>

                {loading ? (
                    <div className="flex flex-wrap gap-2">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div
                                key={i}
                                className="border-border bg-muted/50 h-9 w-28 animate-pulse rounded-full border"
                            />
                        ))}
                    </div>
                ) : (
                    <AmenitiesCloud
                        items={amenities}
                        initialCount={12}
                        tShowMore={(n) => t('amenities.showMore', { count: n })}
                        tShowLess={t('amenities.showLess', 'Prikaži manje')}
                    />
                )}
            </section>

            {(companyName || descriptionParagraphs.length > 0) && (
                <section className="relative mx-auto mb-16 mt-12 w-full px-4 sm:mb-24 sm:mt-16 sm:px-6 lg:px-8">
                    <article className="border-border bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        {companyName && (
                            <h3 className="text-foreground text-base font-semibold sm:text-lg">
                                {companyName}
                            </h3>
                        )}

                        {descriptionParagraphs.length > 0 ? (
                            <div className="text-muted-foreground mt-3 space-y-3 text-sm leading-relaxed sm:text-base">
                                {descriptionParagraphs.map((para, idx) => (
                                    <p key={idx}>{para}</p>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground mt-3 text-sm">
                                {t('home.aboutEmpty', 'Detalji o objektu trenutno nisu dostupni.')}
                            </p>
                        )}
                    </article>
                </section>
            )}
        </>
    );
}
