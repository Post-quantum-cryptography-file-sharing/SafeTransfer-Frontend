import {useParams} from "react-router-dom";
import {useBatch} from "@/hooks/queries/useBatch.ts";
import {BackLink} from "@/components/BackLink.tsx";
import {BatchHeader} from "@/components/BatchHeader.tsx";
import {BatchDetailsSkeleton} from "@/components/BatchDetailsSkeleton.tsx";
import {BatchFilesCard} from "@/components/BatchFilesCard.tsx";
import {BatchRecipientsCard} from "@/components/BatchRecipientsCard.tsx";
import {BatchShareLinksCard} from "@/components/BatchShareLinksCard.tsx";

export function BatchDetailsPage() {
    const params = useParams()
    const {data: batch, isLoading} = useBatch(params.id!)

    return (
        <div className="space-y-8">
            <BackLink to="/files" label="My files"/>

            {isLoading ? (
                <BatchDetailsSkeleton/>
            ) : (
                <>
                    <BatchHeader batch={batch!}/>

                    <div className="flex flex-wrap items-start gap-6">
                        <BatchFilesCard files={batch!.files} zipFileName={batch!.title}/>
                        <div className="flex flex-1 basis-md min-w-0 flex-col gap-6">
                            <BatchShareLinksCard batchId={batch!.id}/>
                            <BatchRecipientsCard batchId={batch!.id} recipients={batch!.recipients}/>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
