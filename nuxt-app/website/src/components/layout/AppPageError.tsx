import image from "@/assets/page-error.png";

export function AppPageError() {
    return (
        <div className="flex flex-col space-y-4 min-h-[400px] p-5 w-full items-center justify-center">
            <img src={image} className="w-[200px]" />
            <h2 className={"text-xl font-bold"}>Oops! The page you are looking for doesn’t exist.</h2>
        </div>
    );
}
