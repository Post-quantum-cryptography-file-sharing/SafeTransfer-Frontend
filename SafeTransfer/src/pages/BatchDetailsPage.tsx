import {useParams} from "react-router-dom";
import {useBatch} from "@/hooks/queries/useBatch.ts";
import {BackLink} from "@/components/BackLink.tsx";
import {BatchHeader} from "@/components/BatchHeader.tsx";
import {BatchDetailsSkeleton} from "@/components/BatchDetailsSkeleton.tsx";
import {BatchFilesCard} from "@/components/BatchFilesCard.tsx";
import {BatchRecipientsCard} from "@/components/BatchRecipientsCard.tsx";
import {BatchShareLinksCard} from "@/components/BatchShareLinksCard.tsx";
import {DeleteBatchButton} from "@/components/DeleteBatchButton.tsx";

export function BatchDetailsPage() {
    const params = useParams()
    const {data: batch, isLoading} = useBatch(params.id!)
    const ready = batch?.status === "Ready"

    return (
        <div className="space-y-8">
            <BackLink to="/files" label="My files"/>

            {isLoading ? (
                <BatchDetailsSkeleton/>
            ) : (
                <>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <BatchHeader batch={batch!}/>
                        <DeleteBatchButton batch={batch!}/>
                    </div>

                    <div className="flex flex-wrap items-start gap-6">
                        <BatchFilesCard files={batch!.files} zipFileName={batch!.title} ready={ready}/>
                        <div className="flex flex-1 basis-md min-w-0 flex-col gap-6">
                            <BatchShareLinksCard batchId={batch!.id} locked={!ready}/>
                            <BatchRecipientsCard batchId={batch!.id} recipients={batch!.recipients} locked={!ready}/>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
