import React from 'react'
import { FiDownload } from 'react-icons/fi'
import { useReactToPrint } from "react-to-print";
import { use_Coins } from '../../apis/user.api';

function DownloadBtn({ docRef, user, setUser }) {

    const handlePdf = useReactToPrint({
        contentRef: docRef,
        documentTitle: "HireCheckAIPDF",

        pageStyle: `
        @page { size: A4; margin: 0; }
        * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-sizing: border-box !important;
        }
        body { margin: 0; padding: 0; background: white; color: black; }
    `,
    onBeforePrint: async () => {
        const parent = docRef.current?.parentElement;
        if (parent) {
            parent.dataset.oldTransform = parent.style.transform;
            parent.style.transform = 'none';
        }
    },
    onAfterPrint: async () => {
        const parent = docRef.current?.parentElement;
        if (parent && parent.dataset.oldTransform) {
            parent.style.transform = parent.dataset.oldTransform;
        }
    }
    })

    const handleDownload = async () => {
        try{
            const coinResponse = await use_Coins({
                coins: 20, action: "resume-builder"
            })

            // if (!coinResponse?.success) {
            //     alert(coinResponse?.message || "Failed to deduct coins");
            //     return;
            // }
            
            setUser((prev) => ({
                ...prev , interviewCoin : coinResponse?.interviewCoin,
            }))

            handlePdf()
        } catch (error) {
            if (error.response?.status === 403) {
                return alert("Not enough Interview Coins.");
            }

            alert(
                error.response?.data?.message ||
                "Something went wrong"
            );
        }
    }

    return (
        <button onClick={handleDownload} className='flex items-center gap-2 rounded-lg bg-black px-3 py-2 text-xs text-white'>
            <FiDownload />
            Download PDF
        </button>
    )
}

export default DownloadBtn

