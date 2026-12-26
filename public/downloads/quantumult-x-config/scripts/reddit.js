if ($response.body) {
	const body = JSON.parse($response.body);
	const data = body?.data;
	const targets = [
		{ path: ["postsInfoByIds"], filter: true },
		{ path: ["home", "elements", "edges"], filter: true },
		{ path: ["homeV3", "elements", "edges"], filter: true },
		{ path: ["subredditV3", "elements", "edges"], filter: true },
		{ path: ["popularV3", "elements", "edges"], filter: true },
		{ path: ["newsV3", "elements", "edges"], filter: true },
		{ path: ["postInfoById", "pdpCommentsAds", "adPosts"], filter: false },
		{ path: ["postInfoById", "commentsPageAds"], filter: false },
		{ path: ["postInfoById", "commentTreeAds"], filter: false },
	];
	const isNotAd = (p) =>
		!(p?.isCreatedFromAdsUi || p?.node?.adEvents || p?.node?.adPayload);
	const get = (obj, path) => path.reduce((o, k) => o?.[k], obj);
	const set = (obj, path, val) => {
		let o = obj;
		for (let i = 0; i < path.length - 1; i++) o = o?.[path[i]];
		if (o) o[path.at(-1)] = val;
	};
	for (const { path, filter } of targets) {
		const arr = get(data, path);
		if (Array.isArray(arr))
			set(data, path, filter ? arr.filter(isNotAd) : []);
	}
	$done({ body: JSON.stringify(body) });
} else {
	$done({});
}
