/**@import { LockfileObject as Lockfile } from "@pnpm/lockfile.types" */
/**@import { PackageManifest as Package } from "@pnpm/types" */
// @ts-check

/**
 * @template T
 * @param { T } x
 */
const $ = (x) => /**@type { NonNullable<T> } */ (x)

/**
 * @param   { Package } pkg
 * @returns { Package }
 */
function readPackage(pkg) {
	const dep = pkg.dependencies
	for (const x in dep) {
		if (/(?:-musl|-ppc64|-wasi)$/.test(x)) delete dep[x]
		if (/(?<!darwin)-arm($|-|64)/.test(x)) delete dep[x]
		if (/(?<!linux|win32)\-(x64)/.test(x)) delete dep[x]
		if (/\b(linux|win32)-(?!x64)/.test(x)) delete dep[x]
	}
	const opt = pkg.optionalDependencies
	for (const x in opt) {
		if (/(?:-musl|-ppc64|-wasi)$/.test(x)) delete opt[x]
		if (/(?<!darwin)-arm($|-|64)/.test(x)) delete opt[x]
		if (/(?<!linux|win32)\-(x64)/.test(x)) delete opt[x]
		if (/\b(linux|win32)-(?!x64)/.test(x)) delete opt[x]
	}
	return pkg
}

/**
 * @param   { Lockfile } lockfile
 * @returns { Lockfile }
 */
function afterAllResolved(lockfile) {
	const pkg = /**@type { Map<string, string[]> } */ (new Map())
	for (const x in lockfile.packages) {
		const i = x.indexOf(`@`, 1)
		const [k, v] = [x.slice(0, i), [x.slice(i + 1)]]
		pkg.set(k, pkg.has(k) ? $(pkg.get(k)).concat(v).sort() : v)
	}
	const vec = [...pkg.entries()].filter(([k, v]) => v.length > 1)
	vec.sort().map((x) => console.log(x)) && console.log()
	return lockfile
}

module.exports = { hooks: { readPackage, afterAllResolved } }
