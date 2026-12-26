import type { Metadata } from "next";

import { Header } from "@/components/Header";

import styles from "./page.module.css";

export const metadata: Metadata = {
	title: "WireGuard SSID Setup on OpenWrt",
	description:
		"How to set up a separate Wi-Fi on OpenWrt to route traffic through WireGuard, while other networks stay on the ISP.",
	openGraph: {
		title: "WireGuard SSID Setup on OpenWrt",
		description:
			"How to set up a separate Wi-Fi on OpenWrt to route traffic through WireGuard, while other networks stay on the ISP.",
		url: "https://yixinwang.de/blog/wireguard-on-openwrt/",
	},
};

const FIREWALL_ROWS = [
	["lan → wan", "accept", "accept", "accept", "off"],
	["lanVPN → wanVPN", "accept", "accept", "accept", "off"],
	["wan", "reject", "accept", "reject", "on"],
	["wanVPN", "reject", "accept", "reject", "on"],
] as const;

export default function WireGuardOnOpenWrtPage() {
	return (
		<>
			<Header
				mode="subpage"
				currentTitle="WireGuard SSID Setup on OpenWrt"
				currentHref="/blog/wireguard-on-openwrt/"
			/>
			<main className={styles.article}>
				<h1>
					Set Up a Separate Wi-Fi Network for WireGuard on OpenWrt
				</h1>
				<p className={styles.date}>18.04.2025</p>

				<h2>Objective</h2>
				<p>
					With the WireGuard client package, an OpenWrt router can
					route traffic through a secure VPN tunnel. However, it’s not
					always desirable to route traffic from all devices through
					the VPN. A more flexible approach is to create a dedicated
					Wi-Fi network (SSID) that routes traffic via WireGuard,
					while keeping the existing SSIDs connected directly to the
					ISP.
				</p>

				<h2>Prerequisites</h2>
				<ul>
					<li>A working WireGuard VPN server</li>
					<li>
						An OpenWrt router with WireGuard client package
						installed
					</li>
					<li>Access to the LuCI web interface</li>
					<li>
						Assumes default interfaces are used: <code>lan</code>{" "}
						(LAN) and <code>wan</code> (WAN)
					</li>
				</ul>

				<h2>Set Up the WireGuard Interface</h2>
				<ul>
					<li>
						Go to <strong>Network → Interfaces</strong> and click{" "}
						<strong>Add new interface…</strong>
					</li>
					<li>
						Name it <code>wanVPN</code>, select{" "}
						<strong>WireGuard VPN</strong> as protocol
					</li>
					<li>
						Under <strong>General Settings</strong>, enter:
						<ul>
							<li>
								Our WireGuard client’s public and private key
							</li>
							<li>
								Client IP address (e.g. <code>10.0.0.2</code>)
							</li>
							<li>
								Check <strong>No Host Routes</strong>
							</li>
						</ul>
					</li>
					<li>
						Under <strong>Firewall Settings</strong>, create a new
						firewall zone named <code>wanVPN</code>
					</li>
					<li>
						In the <strong>Peers</strong> section, click{" "}
						<strong>Add peer</strong> and enter:
						<ul>
							<li>Description (any text we prefer)</li>
							<li>Server’s public key, IP / host, and port</li>
							<li>
								<code>0.0.0.0/0</code> under{" "}
								<strong>Allowed IPs</strong>, and check{" "}
								<strong>Route Allowed IPs</strong>
							</li>
						</ul>
					</li>
				</ul>

				<h2>Set Up the LAN Bridge</h2>
				<ul>
					<li>
						Navigate to{" "}
						<strong>Network → Interfaces → Devices</strong>
					</li>
					<li>
						Edit the existing bridge (<code>br-lan</code> by
						default). Ensure not all the ports (e.g. only{" "}
						<code>lan1</code>) are attached to it
					</li>
					<li>
						Create a new bridge:
						<ul>
							<li>
								Click <strong>Add device configuration…</strong>
							</li>
							<li>
								Name it <code>br-lanVPN</code>
							</li>
							<li>
								Select <strong>Bridge device</strong>
							</li>
							<li>
								Attach an unattached port (e.g.{" "}
								<code>lan2</code>)
							</li>
						</ul>
					</li>
				</ul>

				<div className={styles.note}>
					💡 Alternatively, we can use VLANs instead of separate
					physical ports.
				</div>

				<h2>Create the VPN Wi-Fi Network</h2>
				<ul>
					<li>
						Go to <strong>Network → Wireless</strong>
					</li>
					<li>
						Click <strong>Add</strong> next to our desired radio
						interface
					</li>
					<li>
						Under{" "}
						<strong>Interface Configuration → General Setup</strong>
						, click <strong>Network</strong> → <em>-- custom --</em>
						, and name it <code>lanVPN</code>
					</li>
					<li>Configure SSID, password, encryption etc.</li>
					<li>
						Ensure this new network is the only one assigned to{" "}
						<code>lanVPN</code>
					</li>
				</ul>

				<h2>
					Configure the <code>lanVPN</code> Interface
				</h2>
				<ul>
					<li>
						Go to <strong>Network → Interfaces</strong>, click{" "}
						<strong>Edit</strong> next to <code>lanVPN</code>
					</li>
					<li>
						Change protocol to <strong>Static address</strong>
					</li>
					<li>
						Set the device to <code>br-lanVPN</code>
					</li>
					<li>
						Assign IP (e.g. <code>192.168.2.1</code>) and set
						appropriate netmask
					</li>
					<li>
						Under <strong>Firewall Settings</strong>, assign a new
						zone named <code>lanVPN</code>
					</li>
					<li>
						Under <strong>DHCP Server</strong>, click{" "}
						<strong>Set up DHCP Server</strong>
					</li>
				</ul>

				<h2>Firewall Zone Configuration</h2>
				<ul>
					<li>
						Go to <strong>Network → Firewall</strong>
					</li>
					<li>Ensure the following zone forwarding rules are set:</li>
				</ul>

				<div className={styles.tableWrapper}>
					<table className={styles.table}>
						<thead>
							<tr>
								<th>Zone → Forwards</th>
								<th>Input</th>
								<th>Output</th>
								<th>Intra-zone</th>
								<th>Masquerading</th>
							</tr>
						</thead>
						<tbody>
							{FIREWALL_ROWS.map((row) => (
								<tr key={row[0]}>
									{row.map((cell, colIndex) => (
										<td key={`${row[0]}-${colIndex}`}>
											{cell}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<div className={styles.note}>
					⚠️ At this point, the setup is almost complete, we have set
					up an SSID, a bridge device, a LAN, a WAN interface, and
					their firewall zones, respectively — but it won’t work yet.
					By default, traffic from all LAN interfaces (in this
					tutorial, both <code>lan</code> and <code>lanVPN</code>) are
					still routed to <code>wan</code>. We still need to configure
					custom routing rules so that only <code>lanVPN</code>{" "}
					traffic is sent through the VPN.
				</div>

				<h2>Set Up Policy-Based Routing</h2>
				<ul>
					<li>
						Go to <strong>Network → Routing</strong>
					</li>
					<li>
						Under <strong>IPv4 Rules</strong>, click{" "}
						<strong>Add</strong>:
						<ul>
							<li>
								Incoming interface: <code>lanVPN</code>
							</li>
							<li>
								Outgoing interface: <em>unspecified</em>
							</li>
							<li>
								Table: <code>10</code> (or any unused number)
							</li>
						</ul>
					</li>
					<li>
						Then, under <strong>Static IPv4 Routes</strong>, click{" "}
						<strong>Add</strong>:
						<ul>
							<li>
								Interface: <code>wanVPN</code>
							</li>
							<li>
								Target: <code>0.0.0.0/0</code>
							</li>
							<li>
								Gateway: WireGuard’s client IP address (e.g.{" "}
								<code>10.0.0.2</code>)
							</li>
							<li>
								Table: <code>10</code> (same as the rule above)
							</li>
						</ul>
					</li>
				</ul>

				<p>
					<strong>Final step:</strong> Restart our router to apply all
					settings.
				</p>
			</main>
		</>
	);
}
