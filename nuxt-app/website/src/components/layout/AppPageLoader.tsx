import logo from "@/assets/hosbooking.png";

export function AppPageLoader() {
    return (
        <div className="flex min-h-[400px] w-full items-center justify-center">
            <div className="page-loader-image flex justify-center items-center">
                <img src={logo} className="my-auto" />
            </div>
        </div>
    );
}
