const container = document.getElementById("container")
const message = document.getElementById("message")
const searchInput = document.getElementById("search")
const categoryFilter = document.getElementById("category-filter")
const sortOrder = document.getElementById("sort-order")
const resultCount = document.getElementById("result-count")
let products = []

const formatPrice = (price) => new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
}).format(price)

const createTextElement = (tagName, className, text) => {
    const element = document.createElement(tagName)
    element.className = className
    element.textContent = text
    return element
}

const createProductCard = (product) => {
    const card = document.createElement("article")
    card.className = "card"

    const visual = document.createElement("div")
    visual.className = "product-visual"

    const productId = createTextElement("span", "product-id", `PRODUCT #${product.id}`)
    const image = document.createElement("img")
    image.src = product.image
    image.alt = product.title
    image.loading = "lazy"
    image.decoding = "async"
    visual.append(productId, image)

    const content = document.createElement("div")
    content.className = "card-content"
    content.append(
        createTextElement("p", "category", product.category),
        createTextElement("h3", "", product.title),
        createTextElement("p", "description", product.description)
    )

    const footer = document.createElement("div")
    footer.className = "card-footer"
    footer.appendChild(createTextElement("span", "price", formatPrice(product.price)))

    const rating = document.createElement("span")
    rating.className = "rating"
    rating.setAttribute("aria-label", `Rated ${product.rating.rate} out of 5 from ${product.rating.count} reviews`)
    const filledStars = Math.max(0, Math.min(5, Math.round(product.rating.rate)))
    rating.append(
        createTextElement("span", "rating-stars", `${"★".repeat(filledStars)}${"☆".repeat(5 - filledStars)}`),
        document.createTextNode(`${product.rating.rate} (${product.rating.count})`)
    )
    footer.appendChild(rating)
    content.appendChild(footer)
    card.append(visual, content)

    return card
}

const renderProducts = () => {
    const searchTerm = searchInput.value.trim().toLowerCase()
    const selectedCategory = categoryFilter.value
    const visibleProducts = products
        .filter((product) => {
            const matchesSearch = `${product.title} ${product.description} ${product.category}`
                .toLowerCase()
                .includes(searchTerm)
            return matchesSearch && (!selectedCategory || product.category === selectedCategory)
        })
        .sort((a, b) => {
            if (sortOrder.value === "price-low") return a.price - b.price
            if (sortOrder.value === "price-high") return b.price - a.price
            if (sortOrder.value === "rating") return b.rating.rate - a.rating.rate
            return a.id - b.id
        })

    container.replaceChildren(...visibleProducts.map(createProductCard))
    resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`
    message.hidden = visibleProducts.length > 0
    if (visibleProducts.length === 0) {
        message.textContent = products.length
            ? "No products match those filters. Try another search or category."
            : "No products are available right now."
    }
}

const loadProducts = async () => {
    try {
        const response = await fetch("https://fakestoreapi.com/products")
        if (!response.ok) {
            throw new Error(`Product request failed with status ${response.status}`)
        }

        const data = await response.json()
        if (!Array.isArray(data)) {
            throw new Error("The product service returned an unexpected response.")
        }
        products = data

        const categories = [...new Set(products.map((product) => product.category))].sort()
        categories.forEach((category) => {
            const option = document.createElement("option")
            option.value = category
            option.textContent = category
            categoryFilter.appendChild(option)
        })

        renderProducts()
    } catch (error) {
        message.textContent = "We couldn't load the collection. Please check your connection and try again."
        resultCount.textContent = ""
        console.error("Unable to load products:", error)
    }
}

searchInput.addEventListener("input", renderProducts)
categoryFilter.addEventListener("change", renderProducts)
sortOrder.addEventListener("change", renderProducts)

loadProducts()