"use client";

import { useEffect, useRef, useState } from "react";

export default function UpdateImage({ Src, Alt, Variant, OmitOnFailure = false }) {
	const [HasFailed, SetHasFailed] = useState(!Src);
	const ImageRef = useRef(null);
	useEffect(() =>
	{
		const Image = ImageRef.current;
		SetHasFailed(!Src || !!(Image?.complete && Image.naturalWidth === 0));
	}, [Src]);
	if (HasFailed && OmitOnFailure) return null;

	return (
		<div className={`mssn-news-image mssn-news-image--${Variant}`}>
			{HasFailed ? (
				<div className="mssn-news-image__fallback" aria-hidden="true">
					<span>MSSN</span>
					<i />
				</div>
			) : (
				<img
					ref={ImageRef}
					src={Src}
					alt={Alt}
					loading={Variant === "featured" ? "eager" : "lazy"}
					onError={() => SetHasFailed(true)}
				/>
			)}
		</div>
	);
}
