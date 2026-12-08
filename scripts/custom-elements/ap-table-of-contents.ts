import * as Utilities from "../utilities.js";

const DefaultAcceptedHeaders = "h2, h3, h4, h5, h6";

interface HeaderEntry {
	hash: string;
	text: string;
	level: number;
}

class TableOfContents extends HTMLElement {
	get acceptedHeaders() {
		return this.getAttribute("acceptedHeaders") ?? DefaultAcceptedHeaders;
	}

	set acceptedHeaders(val) {
		this.setAttribute("acceptedHeaders", val);
	}

	headers: HeaderEntry[] | undefined;

	constructor() {
		// Always call super first in constructor
		super();
	}

	connectedCallback() {
		this.Render();
	}

	Render() {
		this.innerHTML = "";

		// Ensure the headers list exists
		if (!this.headers) {
			this.DetectHeaders();
		}

		if (!this.headers) {
			throw new Error("Failed to create headers list for ap-table-of-contents");
		}

		console.log(this.headers);

		// Create the ordered list elements
		const innerDiv: HTMLDivElement = document.createElement("div");
		let currentNode: HTMLElement = document.createElement("ol");
		let currentItem: HTMLLIElement;
		let currentAnchor: HTMLAnchorElement;
		let lastEntry = { level: 0 } as HeaderEntry;

		innerDiv.classList.add("table-of-contents-container");

		this.appendChild(innerDiv);
		innerDiv.appendChild(currentNode);

		for (let header of this.headers) {
			currentItem = document.createElement("li");
			currentAnchor = document.createElement("a");
			currentAnchor.innerText = header.text;
			currentAnchor.href = header.hash;
			currentItem.appendChild(currentAnchor);

			if (header.level > lastEntry.level) {
				// Go one level deeper
				let lastItem = currentNode.lastChild as ChildNode;
				let newNode = document.createElement("ol");
				lastItem.appendChild(newNode);

				currentNode = newNode;
			} else if (header.level < lastEntry.level) {
				// Go one level shallower
				currentNode = currentNode.parentElement?.parentElement as HTMLElement;
			}

			currentNode.appendChild(currentItem);
			lastEntry = header;
		}
	}

	DetectHeaders() {
		const headerElementTypes = this.acceptedHeaders.toUpperCase().split(", ");
		let headers: NodeListOf<Element>;
		let entry: HeaderEntry;

		// Error checking
		if (headerElementTypes.length < 2) {
			throw new Error(
				"Insufficient number of accepted headers in ap-table-of-contents. Minimum is 2 and entries are to be separated by ', '.",
			);
		}

		if (!this.parentElement) {
			throw new Error("Parent object of an ap-table-of-contents detected");
		}

		headers = this.parentElement.querySelectorAll(this.acceptedHeaders);

		if (headers.length < 1) {
			throw new Error(`No elements from the list "${this.acceptedHeaders}" found in parent object an ap-table-of-contents`);
		}

		// Parse out the nodes
		this.headers = [];

		headers.forEach((element) => {
			entry = {} as HeaderEntry;

			entry.hash = `#${element.id}`;
			entry.text = element.textContent;
			entry.level = headerElementTypes.indexOf(element.nodeName);

			this.headers?.push(entry);
		});
	}
}

customElements.define("ap-table-of-contents", TableOfContents);
