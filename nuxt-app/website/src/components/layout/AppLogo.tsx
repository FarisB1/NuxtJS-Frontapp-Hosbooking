import { appConfig } from "@/config"
import {useDomain} from "@/hooks";

export function AppLogo() {
    const { domain } = useDomain()
    const logo = domain?.logo

    return (
        <div className="flex items-center gap-2">
            {logo ? (
                <img
                    src={logo}
                    alt={domain?.accommodationName || appConfig.name}
                    className="app-logo h-10 w-auto max-w-[120px] object-contain"
                />
            ) : (
                <span className="font-semibold text-nowrap">{appConfig.name}</span>
            )}
        </div>
    )
}
