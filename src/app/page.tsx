import Link from "next/link";

import { Header } from "@/components/Header";
import { Sticker, StickerStage } from "@/components/StickerStage";
import { CONTACTS, HOME_NAV_ITEMS, OTHER_LINKS, PROJECTS } from "@/data/site";

import styles from "./page.module.css";

export default function HomePage() {
	return (
		<>
			<Header mode="home" navItems={HOME_NAV_ITEMS} />
			<main className={styles.scrollable}>
				<StickerStage>
					<Sticker
						id="favicon"
						src="/favicon.png"
						alt="Draggable favicon sticker"
						size="clamp(5.5rem, 9vw, 8.5rem)"
						tilt={-12}
						padding={10}
						anchorSelector="#about-me h2"
					/>
				</StickerStage>
				<section className={styles.content} id="about-me">
					<div className={styles.contentWrapper}>
						<h2 data-sticker-avoid="">About me</h2>
						<div className={styles.textWrapper}>
							<p
								className={styles.aboutText}
								data-about-text=""
								data-sticker-avoid=""
							>
								I’m Yixin Wang (Eason), an MSc Automotive
								Systems student at TU Berlin and a working
								student software engineer based in Berlin. In my
								free time, I build browser extensions, customise
								Firefox and Safari, write developer tools, and
								experiment with typography and small web
								utilities.
							</p>
						</div>
					</div>
				</section>

				<section className={styles.content} id="projects">
					<div className={styles.contentWrapper}>
						<h2 data-sticker-avoid="">Projects</h2>
						<ul className={styles.itemList}>
							{PROJECTS.map((project) => (
								<li
									key={project.href}
									className={styles.itemRow}
								>
									<div className={styles.itemText}>
										<div
											className={styles.itemTitleRow}
											data-sticker-avoid=""
										>
											<a
												className={styles.itemTitleLink}
												href={project.href}
												target="_blank"
												rel="noopener noreferrer"
											>
												{project.title}
											</a>
											{project.secondaryLink && (
												<a
													className={styles.liveLink}
													href={
														project.secondaryLink
															.href
													}
													target="_blank"
													rel="noopener noreferrer"
												>
													{
														project.secondaryLink
															.label
													}
												</a>
											)}
										</div>
										<div
											className={styles.itemDescription}
											data-sticker-avoid=""
										>
											{project.description}
										</div>
									</div>
								</li>
							))}
						</ul>
					</div>
				</section>

				<section className={styles.content} id="links">
					<div className={styles.contentWrapper}>
						<h2 data-sticker-avoid="">Links</h2>
						<ul className={styles.itemList}>
							{OTHER_LINKS.map((link) => (
								<li key={link.href} className={styles.itemRow}>
									<div className={styles.itemText}>
										<div
											className={styles.itemTitleRow}
											data-sticker-avoid=""
										>
											{link.external ? (
												<a
													className={
														styles.itemTitleLink
													}
													href={link.href}
													target="_blank"
													rel="noopener noreferrer"
												>
													{link.title}
												</a>
											) : (
												<Link
													className={
														styles.itemTitleLink
													}
													href={link.href}
												>
													{link.title}
												</Link>
											)}
										</div>
										<div
											className={styles.itemDescription}
											data-sticker-avoid=""
										>
											{link.description}
										</div>
									</div>
								</li>
							))}
						</ul>
					</div>
				</section>

				<section
					className={`${styles.content} ${styles.lastSection}`}
					id="contact-infos"
				>
					<div className={styles.contentWrapper}>
						<h2 data-sticker-avoid="">Contact &amp; CV</h2>
						{CONTACTS.map((contact) => (
							<p key={contact.label} data-sticker-avoid="">
								{contact.label}:{" "}
								<a
									href={contact.href}
									{...(contact.external
										? {
												target: "_blank",
												rel: "noopener noreferrer",
											}
										: {})}
								>
									{contact.display}
								</a>
							</p>
						))}
					</div>
				</section>
			</main>
		</>
	);
}
