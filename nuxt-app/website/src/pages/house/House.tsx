import { useSearchParams } from 'react-router-dom';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
    AmenitiesInfo,
    Gallery,
    RateSelectorValues,
    RoomsList,
    SearchSection,
} from '@/components/house';
import { useCart, useHouseDetails, usePageTitle } from '@/hooks';
import { CalendarPricing, SearchParams, SelectedRatesByRoom } from '@/types';
import { CartSheet, ArticlesModal } from '@/components/cart';
import { Article, RatePlan, Room } from '@/api';
import { motion } from 'framer-motion';
import { LocationBadge, Skeleton } from '@/components/ui';
import { mapsUrl } from '@/lib';
import { AppPageLoader } from '@/components/layout/AppPageLoader.tsx';
import { AppPageError } from '@/components/layout/AppPageError.tsx';

export default function House() {
    const [params] = useSearchParams();
    const houseId = params.get('id') ?? '';

    useEffect(() => {
        clear();
        setOpen(false);
        setSelectedRates({});
        setArticlesOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [houseId]);

    // --- House Details Hook ---
    const {
        roomImageBaseUrl,
        roomAmenityBaseUrl,
        house,
        images,
        rooms,
        calendarPricing,
        loadingState,
        loading,
        loadAll,
        increaseRoomAvailability,
        decreaseRoomAvailability,
    } = useHouseDetails(houseId);

    // --- Default Search Params from URL ---
    const defaultSearch: SearchParams = useMemo(
        () => ({
            houseId: houseId ?? '',
            checkIn: params.get('checkIn') ?? '',
            checkOut: params.get('checkOut') ?? '',
            adults: params.get('adults') ?? '2',
            children: params.get('children') ?? '0',
            rooms: params.get('rooms') ?? '1',
        }),
        [params, houseId],
    );

    const [search, setSearch] = useState<SearchParams>(defaultSearch);
    const [roomLoading, setRoomLoading] = useState(false);

    // --- Cart Logic ---
    const {
        open,
        setOpen,
        add,
        remove,
        confirm,
        forceConfirm,
        articlesOpen,
        setArticlesOpen,
        availableArticles,
        mappedItems,
        clear,
    } = useCart();

    // --- Selected Rates (per room/rate) ---
    const [selectedRates, setSelectedRates] = useState<SelectedRatesByRoom>({});

    const handleRateChange = (
        roomId: string,
        rateName: string,
        field: keyof RateSelectorValues,
        value: string | string[],
    ) => {
        setSelectedRates((prev) => {
            const roomMap = prev[roomId] ?? {};
            const current: RateSelectorValues = roomMap[rateName] ?? {
                adults: '0',
                children: '0',
                ages: [],
            };

            const next: RateSelectorValues = { ...current };

            if (field === 'ages') {
                next.ages = Array.isArray(value) ? value : [value];
            } else if (field === 'adults' || field === 'children') {
                next[field] = String(value);
                if (field === 'children') {
                    const c = parseInt(String(value), 10) || 0;
                    next.ages = Array.from({ length: c }, (_, i) => current.ages[i] ?? '');
                }
            }

            return {
                ...prev,
                [roomId]: {
                    ...roomMap,
                    [rateName]: next,
                },
            };
        });
    };

    useEffect(() => {
        if (!houseId) return;
        if (!search.checkIn || !search.checkOut) return;

        setRoomLoading(true);
        (async () => {
            try {
                await loadAll(search);
            } finally {
                setRoomLoading(false);
            }
        })();
    }, [houseId, search, loadAll]);

    const handleSearch = useCallback(
        async (s: SearchParams) => {
            clear();
            setOpen(false);
            setSelectedRates({});

            setSearch(s);
            const next = new URLSearchParams(params);
            if (houseId) next.set('id', houseId);
            next.set('checkIn', s.checkIn);
            next.set('checkOut', s.checkOut);
            next.set('adults', s.adults);
            next.set('children', s.children);
            next.set('rooms', s.rooms);
            window.history.replaceState(null, '', `?${next.toString()}`);
            // ❌ remove: await loadAll(s);
        },
        [params, houseId, clear, setOpen, setSelectedRates],
    );

    const handleConfirm = async () => {
        await confirm(houseId, search.checkIn, search.checkOut);
    };

    const handleForceConfirm = async (selectedArticles: Article[]) => {
        try {
            await forceConfirm(selectedArticles, houseId, search.checkIn, search.checkOut);
        } catch (err) {
            console.error('Force confirm failed:', err);
        }
    };

    usePageTitle('pageTitle.house', { name: house?.name ?? '' }, house?.name || 'House');

    const cartCount = mappedItems.length;
    const showStickyBar = cartCount > 0 && !open;

    if (loadingState === 'loading') {
        return <AppPageLoader />
    }
    if (loadingState === 'error') {
        return <AppPageError />
    }

    if (loadingState === 'success' && house) {
        return (
            <>
                {/* Cart & ArticlesModal */}
                {(open || cartCount > 0) && (
                    <CartSheet
                        cart={mappedItems}
                        open={open}
                        onOpenChange={setOpen}
                        onRemove={(index) => {
                            const removedItem = mappedItems[index];
                            if (removedItem?.roomId) increaseRoomAvailability(removedItem.roomId);
                            remove(index);
                        }}
                        onContinue={handleConfirm}
                        checkIn={search.checkIn}
                        checkOut={search.checkOut}
                    />
                )}

                <ArticlesModal
                    open={articlesOpen}
                    onClose={() => setArticlesOpen(false)}
                    articles={availableArticles}
                    onConfirm={async (selected) => {
                        setArticlesOpen(false);
                        await handleForceConfirm(selected);
                        clear();
                        setOpen(false);
                    }}
                />




                {/* PAGE WRAPPER */}
                <div className="mx-auto max-w-[1280px] px-4 pt-4 pb-24 md:px-6 md:pt-6 md:pb-12">

                    <motion.header className="relative mb-8 md:mb-10"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }} >

                        <div className="overflow-hidden border-0 bg-transparent p-0 transition">
                            <div className="relative">
                                {
                                    images.length > 0 ? (
                                        <>
                                            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3 md:p-4">
                                                <LocationBadge
                                                    href={mapsUrl(
                                                        house.latitude,
                                                        house.longitude,
                                                        `${house.street} ${house.postalCode}, ${house.city}, ${house.state}`,
                                                    )}
                                                    label={`${house.city || ''}${house.state ? ', ' + house.state : ''}`}
                                                />
                                            </div>
                                            {/* Gallery */}
                                            <Gallery images={images} />
                                            {/* bottom overlay text */}
                                            <div className="pointer-events-none absolute z-2 inset-x-0 bottom-0">
                                                <div className="pointer-events-auto px-4 py-4 md:px-6">
                                                    <h1 className="text-2xl font-bold text-white drop-shadow-sm md:text-3xl">
                                                        {house.name}
                                                    </h1>
                                                    <p className="text-sm text-white/90 md:text-base">
                                                        {house.street} {house.postalCode}, {house.city}
                                                        {house.state ? `, ${house.state}` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="w-full flex flex-col space-y-2">
                                            <h1 className="text-2xl font-bold md:text-3xl">
                                                {house.name}
                                            </h1>
                                            <p >
                                                {house.street} {house.postalCode}, {house.city}
                                                {house.state ? `, ${house.state}` : ''}
                                            </p>
                                        </div>
                                    )
                                }
                            </div>
                        </div>

                    </motion.header>

                    <div className={"col-span-1"}>
                        <AmenitiesInfo
                            amenities={house.amenities}
                            description={house.description}
                            checkIn={house.checkInFrom}
                            checkOut={house.checkOutUntil}
                        />
                    </div>

                    <div className={"w-full mt-8"}>

                        <section aria-labelledby="search-heading">
                            <SearchSection
                                key={houseId}
                                defaultValues={search}
                                calendarPricing={calendarPricing as CalendarPricing | undefined}
                                onSearch={handleSearch}
                            />
                        </section>

                        <div className={"col-span-2"}>
                            {/* ROOMS */}
                            <section id="rooms" aria-labelledby="rooms-heading">
                                {roomLoading ? (
                                    <RoomsSkeleton />
                                ) : (
                                    <RoomsList
                                        // stable key: avoids remounts while preserving updates
                                        key={`${rooms.length}:${rooms.reduce((a, r) => a + (r.availableRooms ?? 0), 0)}`}
                                        rooms={rooms}
                                        selectedRates={selectedRates}
                                        invalidRates={{}}
                                        onRateChange={handleRateChange}
                                        onAddToCart={async (room: Room, rate: RatePlan) => {
                                            const selection = selectedRates[room.id]?.[rate.name] ?? {
                                                adults: '',
                                                children: '',
                                                ages: [],
                                            };

                                            const success = await add(
                                                room,
                                                rate,
                                                selection,
                                                houseId,
                                                search.checkIn,
                                                search.checkOut,
                                            );
                                            if (success) decreaseRoomAvailability(room.id);
                                        }}
                                        loading={loading}
                                        imageBaseUrl={roomImageBaseUrl}
                                        amenityBaseUrl={roomAmenityBaseUrl}
                                    />
                                )}
                            </section>
                        </div>



                    </div>




                </div>

                {/* Sticky mobile action bar */}
                <StickyActionBar
                    show={showStickyBar}
                    count={cartCount}
                    onOpenCart={() => setOpen(true)}
                    onContinue={handleConfirm}
                />

                {/* aria-live region for cart feedback */}
                <div aria-live="polite" className="sr-only">
                    {cartCount === 0
                        ? 'Cart is empty'
                        : `${cartCount} item${cartCount > 1 ? 's' : ''} in cart`}
                </div>
            </>
        );
    }

}

/** Sticky mobile action bar (appears after first add to cart) */
function StickyActionBar({
    show,
    count,
    onOpenCart,
    onContinue,
}: {
    show: boolean;
    count: number;
    onOpenCart: () => void;
    onContinue: () => void | Promise<void>;
}) {
    if (!show) return null;
    return (
        <div className="bg-background/95 supports-[backdrop-filter]:bg-background/75 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden">
            <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-3">
                <button
                    type="button"
                    onClick={onOpenCart}
                    className="h-11 flex-1 rounded-lg border text-sm font-medium"
                >
                    View cart ({count})
                </button>
                <button
                    type="button"
                    onClick={onContinue}
                    className="bg-primary text-primary-foreground h-11 flex-[1.4] rounded-lg text-sm font-semibold"
                >
                    Continue
                </button>
            </div>
        </div>
    );
}

/** Rooms skeleton only */
function RoomsSkeleton() {
    return (
        <div className="mt-6 space-y-6 md:space-y-8" role="status" aria-label="Loading rooms">
            {[...Array(3)].map((_, i) => (
                <motion.div
                    key={i}
                    className="bg-card rounded-xl border p-5 shadow-sm"
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    {/* Title + Info */}
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <Skeleton className="h-5 w-1/3 rounded" />
                        <div className="flex gap-4">
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-4 w-20 rounded" />
                        </div>
                    </div>

                    {/* Availability */}
                    <Skeleton className="mb-4 h-4 w-24 rounded" />

                    {/* Rate Plan block */}
                    <div className="space-y-3">
                        {[...Array(2)].map((_, idx) => (
                            <div key={idx} className="bg-muted/40 space-y-3 rounded-lg border p-4">
                                <Skeleton className="h-4 w-1/2 rounded" />
                                <Skeleton className="h-3 w-full rounded" />
                                <Skeleton className="h-3 w-3/4 rounded" />
                                <div className="flex gap-3 pt-2">
                                    <Skeleton className="h-10 w-20 rounded-lg" />
                                    <Skeleton className="h-10 w-32 rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
