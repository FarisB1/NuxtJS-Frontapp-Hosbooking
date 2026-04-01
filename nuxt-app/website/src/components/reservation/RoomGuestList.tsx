import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { updateTraveller, Traveller, ReservationRoom, ReservationFormConfig } from '@/api';
import { EditTravellerDialog } from '@/components/dialogs';
import { ReservationCustomer } from '@/api/types';
import RoomCard from './RoomCard';
import { formatDateRangeCompact } from '@/lib';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui';

interface Props {
    checkIn: string;
    checkOut: string;
    rooms: ReservationRoom[];
    travellers: Traveller[];
    formConfig: ReservationFormConfig;
    customer?: ReservationCustomer;
}

export default function RoomGuestList({
    rooms,
    travellers: initialTravellers,
    formConfig,
    customer,
    checkIn,
    checkOut,
}: Props) {
    const [selectedTraveller, setSelectedTraveller] = useState<Traveller | null>(null);
    const [editOpen, setEditOpen] = useState(false);
    const [travellers, setTravellers] = useState<Traveller[]>(initialTravellers);
    const [errorField, setErrorField] = useState<string | undefined>();
    const [errorMessage, setErrorMessage] = useState<string | undefined>();
    const [, setLoading] = useState(false);
    const { t, i18n } = useTranslation();

    const isDesktop =
        typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches;
    const [openIds, setOpenIds] = useState<string[]>([]);

    useEffect(() => {
        // Desktop: open all. Mobile: open if there’s exactly 1 room.
        const initial = isDesktop
            ? rooms.map((r) => String(r.detailId))
            : rooms.length === 1
              ? [String(rooms[0].detailId)]
              : [];
        setOpenIds(initial);
    }, [isDesktop, rooms]);

    const handleEditClick = (traveller: Traveller) => {
        setSelectedTraveller(traveller);
        setErrorField(undefined);
        setErrorMessage(undefined);
        setEditOpen(true);
    };

    const handleUpdateTraveller = async (updated: Partial<Traveller>) => {
        if (!selectedTraveller) return { success: false };

        setLoading(true);
        setErrorField(undefined);
        setErrorMessage(undefined);

        const result = await updateTraveller({
            fromPage: 'booking',
            id: selectedTraveller.id,
            type: selectedTraveller.type,
            firstName: updated.firstName ?? '',
            lastName: updated.lastName ?? '',
            email: updated.email ?? '',
            dob: updated.dob ?? '',
            gender: updated.gender ?? '',
            street: updated.street ?? '',
            postalCode: updated.postalCode ?? '',
            city: updated.city ?? '',
            country: updated.country ?? '',
            state: updated.state ?? '',
            province: updated.province ?? '',
            birthPlace: updated.birthPlace ?? '',
            birthCountry: updated.birthCountry ?? '',
            documentType: updated.passport?.type ?? '',
            documentNumber: updated.passport?.number ?? '',
            documentIssuedDate: updated.passport?.issuedDate ?? '',
            documentIssuedPlace: updated.passport?.issuedPlace ?? '',
        });

        if (!result.success) {
            setErrorField(result.errorIndex ?? undefined);
            setErrorMessage(result.message || 'Update failed.');
            setLoading(false);
            return result;
        }

        const updatedList = travellers.map((t) =>
            t.id === selectedTraveller.id ? { ...t, ...updated } : t,
        );
        setTravellers(updatedList);
        setEditOpen(false);
        setLoading(false);

        return result;
    };

    if (!rooms?.length) return null;

    return (
        <div className="space-y-6">
            <Accordion
                type="multiple"
                value={openIds}
                onValueChange={(v) => setOpenIds(v as string[])}
                className="space-y-6"
            >
                {rooms.map((room, i) => {
                    const id = String(room.detailId);
                    const roomTravs = travellers.filter((t) => t.detailId === room.detailId);
                    const dateText = formatDateRangeCompact(checkIn, checkOut, i18n.language);

                    return (
                        <AccordionItem
                            key={id}
                            value={id}
                            className="border-border/60 bg-card/60 overflow-hidden rounded-2xl border shadow-sm"
                        >
                            <AccordionTrigger className="hover:bg-background/60 w-full rounded-2xl px-4 py-3 md:px-5">
                                <div className="flex w-full items-center gap-3 md:gap-4">
                                    <span className="bg-muted text-foreground/90 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                        {i + 1}
                                    </span>

                                    <h4 className="min-w-0 flex-1 truncate text-base leading-tight font-semibold md:text-lg">
                                        {room.category || t('room.room', 'Room')}
                                    </h4>

                                    <span className="text-foreground/80 hidden max-w-[28rem] min-w-0 truncate text-sm md:block md:text-base">
                                        {dateText}
                                    </span>
                                </div>

                                <div className="text-muted-foreground mt-1 w-full text-xs md:hidden">
                                    {dateText}
                                </div>
                            </AccordionTrigger>

                            <AccordionContent>
                                <div className="p-4 md:p-5">
                                    <RoomCard
                                        room={room}
                                        travellers={roomTravs}
                                        checkIn={checkIn}
                                        checkOut={checkOut}
                                        formConfig={formConfig}
                                        onEdit={handleEditClick}
                                        onPassportUploaded={(updated) => {
                                            if (!updated) return;
                                            setTravellers((prev) =>
                                                prev.map((t) =>
                                                    t.id === updated.id ? { ...t, ...updated } : t,
                                                ),
                                            );
                                            toast.success(t('traveller.uploadSuccess'));
                                        }}
                                    />
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>

            <EditTravellerDialog
                open={editOpen}
                onClose={() => setEditOpen(false)}
                traveller={selectedTraveller}
                onUpdate={handleUpdateTraveller}
                formConfig={formConfig}
                customer={customer}
                errorField={errorField}
                errorMessage={errorMessage}
                setLoading={setLoading}
            />
        </div>
    );
}
