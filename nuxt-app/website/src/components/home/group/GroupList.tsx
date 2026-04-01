import { useEffect, useState } from "react";
import { fetchGroup } from "@/api";
import { FetchGroupResponse } from "@/api/group.ts";
import { GroupCard, GroupSectionHeader } from "@/components/home/group/index.ts";
import GroupOfferPanel from "@/components/home/group/GroupOfferPanel.tsx";

const PRIMARY_GROUP_ID = "Z0NQZ2lwY1RDY1dpUmUxV2RaUHJkUT09";

export default function GroupList() {
    const [groupData, setGroupData] = useState<FetchGroupResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGroupData = async () => {
            const res = await fetchGroup({ groupId: PRIMARY_GROUP_ID });
            if (res.success && res.data?.group) {
                setGroupData(res.data);
            }
            setLoading(false);
        };
        void fetchGroupData();
    }, []);

    const group = groupData?.group;

    if (loading || !group) return null;

    return (
        <div className="mb-16">
            <GroupOfferPanel>
                <GroupSectionHeader />
                <div className="p-5 sm:p-8">
                    <GroupCard
                        group={group}
                        checkInDate={groupData.checkInDate}
                        checkOutDate={groupData.checkOutDate}
                    />
                </div>
            </GroupOfferPanel>
        </div>
    );
}
