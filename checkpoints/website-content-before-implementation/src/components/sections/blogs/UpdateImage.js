"use client";

import { useState } from "react";

export default function UpdateImage({ Src, Alt, Variant }) {
	const [HasFailed, SetHasFailed] = useState(!Src);

	return (
		<div className={`mssn-news-image mssn-news-image--${Variant}`}>
			{HasFailed ? (
				<div className="mssn-news-image__fallback" aria-hidden="true">
					<span>MSSN</span>
					<i />
				</div>
			) : (
				<img
					src={Src}
					alt={Alt}
					loading={Variant === "featured" ? "eager" : "lazy"}
					onError={() => SetHasFailed(true)}
				/>
			)}
		</div>
	);
}
