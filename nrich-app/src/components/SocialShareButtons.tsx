"use client";
import { track } from "@/lib/tracking";

interface Props {
    productId: string;
    productName: string;
    url?: string;
}

export default function SocialShareButtons({ productId, productName, url }: Props) {
    const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(`${productName} - NRICH`);

    const handleShare = (platform: string, shareLink: string) => {
        track.shareProduct(platform, productId, productName);
        track.ctaClick(`share_${platform}`, "product");
        window.open(shareLink, "_blank", "width=600,height=400");
    };

    return (
        <div className="d-flex align-items-center gap-2 mt-3">
            <span className="text-muted me-1" style={{ fontSize: 13 }}>শেয়ার করুন:</span>
            <button
                onClick={() => handleShare("facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}
                className="btn btn-sm"
                style={{ background: "#1877f2", color: "white", borderRadius: "50%", width: 32, height: 32, padding: 0, lineHeight: "32px" }}
                title="Facebook"
            >
                <i className="fab fa-facebook-f" />
            </button>
            <button
                onClick={() => handleShare("twitter", `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`)}
                className="btn btn-sm"
                style={{ background: "#000", color: "white", borderRadius: "50%", width: 32, height: 32, padding: 0, lineHeight: "32px" }}
                title="X (Twitter)"
            >
                <i className="fab fa-x-twitter" />
            </button>
            <button
                onClick={() => handleShare("whatsapp", `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`)}
                className="btn btn-sm"
                style={{ background: "#25d366", color: "white", borderRadius: "50%", width: 32, height: 32, padding: 0, lineHeight: "32px" }}
                title="WhatsApp"
            >
                <i className="fab fa-whatsapp" />
            </button>
            <button
                onClick={() => handleShare("pinterest", `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`)}
                className="btn btn-sm"
                style={{ background: "#e60023", color: "white", borderRadius: "50%", width: 32, height: 32, padding: 0, lineHeight: "32px" }}
                title="Pinterest"
            >
                <i className="fab fa-pinterest-p" />
            </button>
            <button
                onClick={() => {
                    if (navigator.share) {
                        navigator.share({ title: productName, url: shareUrl });
                    } else {
                        navigator.clipboard.writeText(shareUrl);
                        alert("Link copied!");
                    }
                    track.shareProduct("native", productId, productName);
                }}
                className="btn btn-sm"
                style={{ background: "#6c757d", color: "white", borderRadius: "50%", width: 32, height: 32, padding: 0, lineHeight: "32px" }}
                title="Share / Copy Link"
            >
                <i className="fas fa-share-alt" />
            </button>
        </div>
    );
}
