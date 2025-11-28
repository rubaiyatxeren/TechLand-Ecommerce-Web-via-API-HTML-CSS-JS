const BASE_URL = "https://fakestoreapi.com/products";

// App state
const state = {
  products: [], // Empty initially - will be loaded from API
  cart: JSON.parse(localStorage.getItem("cart")) || [],
  filteredProducts: [],
  searchTimeout: null,
  currentFilters: {
    searchTerm: "",
    categories: [],
    priceRange: null,
    minRating: null,
  },
};

// DOM elements cache
const elements = {
  productsGrid: document.getElementById("productsGrid"),
  cartCount: document.getElementById("cartCount"),
  cartItems: document.getElementById("cartItems"),
  cartTotal: document.getElementById("cartTotal"),
  cartSidebar: document.getElementById("cartSidebar"),
  productModal: document.getElementById("productModal"),
  modalContent: document.getElementById("modalContent"),
  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
};

// Load products from FakeStore API
async function loadProducts() {
  try {
    showLoading();

    const response = await fetch(BASE_URL);
    const data = await response.json();

    // Transform API data to match our structure
    state.products = data.map((product) => ({
      id: product.id,
      name:
        product.title.length > 50
          ? `${product.title.slice(0, 50)}...`
          : product.title,
      price: Math.round(product.price),
      category: mapCategory(product.category),
      originalCategory: product.category, // Keep original for filtering
      image: product.image,
      rating: product.rating.rate,
      count: product.rating.count,
      description:
        product.description.length > 150
          ? `${product.description.slice(0, 150)}...`
          : product.description,
      specs: [
        `Category: ${product.category}`,
        `Rating: ${product.rating.rate}/5`,
        `Reviews: ${product.rating.count}`,
      ],
      inStock: true,
      // Add searchable fields for better search
      searchText:
        `${product.title} ${product.category} ${product.description}`.toLowerCase(),
    }));

    state.filteredProducts = [...state.products];
    renderProducts();
    updateCartCount();
    setupEventListeners();

    // Update category filter options based on actual data
    updateCategoryFilters();
  } catch (error) {
    console.error("Error loading products:", error);
    showError();
  }
}

// Map API categories to our categories
function mapCategory(apiCat) {
  const categoryMap = {
    "men's clothing": "fashion",
    "women's clothing": "fashion",
    jewelery: "accessory",
    electronics: "electronics",
  };
  return categoryMap[apiCat] || "other";
}

// Update category filters based on actual product categories
function updateCategoryFilters() {
  const categoriesContainer = document.querySelector(".space-y-2");
  const uniqueCategories = [...new Set(state.products.map((p) => p.category))];

  // Clear existing category filters
  categoriesContainer.innerHTML = "";

  // Add checkboxes for each unique category
  uniqueCategories.forEach((category) => {
    const label = document.createElement("label");
    label.className = "flex items-center";
    label.innerHTML = `
      <input
        type="checkbox"
        value="${category}"
        onchange="handleCategoryChange(this)"
        class="mr-2"
      />
      <span>${formatCategoryName(category)}</span>
    `;
    categoriesContainer.appendChild(label);
  });
}

// Format category name for display
function formatCategoryName(category) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function showLoading() {
  elements.productsGrid.innerHTML = `
    <div class="col-span-3 text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-500">Loading products...</p>
    </div>
  `;
}

function showError() {
  elements.productsGrid.innerHTML = `
    <div class="col-span-3 text-center py-12">
      <i class="fas fa-exclamation-triangle text-6xl text-red-500 mb-4"></i>
      <p class="text-xl text-gray-500">Error loading products</p>
      <button onclick="loadProducts()" class="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
        Retry
      </button>
    </div>
  `;
}

// Initialize the app
function init() {
  loadProducts();
}

// Set up event listeners
function setupEventListeners() {
  // Enhanced search with debouncing and instant feedback
  elements.searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.trim();

    // Show/hide clear button
    toggleClearSearchButton(searchTerm);

    // Update search state
    state.currentFilters.searchTerm = searchTerm;

    // Clear previous timeout
    clearTimeout(state.searchTimeout);

    // Show searching indicator for longer searches
    if (searchTerm.length > 2) {
      showSearchingIndicator();
    }

    // Debounce search execution
    state.searchTimeout = setTimeout(() => {
      performSearch();
    }, 400);
  });

  // Add clear search functionality
  elements.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      clearSearch();
    }
  });

  // Close modal when clicking outside
  elements.productModal.addEventListener("click", (e) => {
    if (e.target === elements.productModal) {
      closeModal();
    }
  });
}

// Toggle clear search button visibility
function toggleClearSearchButton(searchTerm) {
  let clearButton = document.getElementById("clearSearch");

  if (!clearButton && searchTerm) {
    // Create clear button if it doesn't exist
    const searchContainer = elements.searchInput.parentElement;
    clearButton = document.createElement("button");
    clearButton.id = "clearSearch";
    clearButton.innerHTML = '<i class="fas fa-times"></i>';
    clearButton.className =
      "absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors";
    clearButton.onclick = clearSearch;
    searchContainer.appendChild(clearButton);
  } else if (clearButton && !searchTerm) {
    // Remove clear button when no search term
    clearButton.remove();
  }
}

// Clear search functionality
function clearSearch() {
  elements.searchInput.value = "";
  state.currentFilters.searchTerm = "";
  toggleClearSearchButton("");
  performSearch();
  elements.searchInput.focus();
}

// Show searching indicator
function showSearchingIndicator() {
  const existingIndicator = document.getElementById("searchingIndicator");
  if (!existingIndicator) {
    const searchContainer = elements.searchInput.parentElement;
    const indicator = document.createElement("div");
    indicator.id = "searchingIndicator";
    indicator.className = "absolute right-10 top-3";
    indicator.innerHTML =
      '<div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>';
    searchContainer.appendChild(indicator);

    // Remove indicator after search completes
    setTimeout(() => {
      indicator.remove();
    }, 400);
  }
}

// Enhanced search functionality
function performSearch() {
  const { searchTerm, categories, priceRange, minRating } =
    state.currentFilters;

  state.filteredProducts = state.products.filter((product) => {
    // Search term filter
    if (searchTerm) {
      const searchableText = product.searchText;
      if (!searchableText.includes(searchTerm.toLowerCase())) {
        return false;
      }
    }

    // Category filter
    if (categories.length > 0 && !categories.includes(product.category)) {
      return false;
    }

    // Price range filter
    if (priceRange) {
      const [min, max] = priceRange
        .split("-")
        .map((val) => (val === "+" ? Infinity : parseInt(val)));
      if (max === Infinity) {
        if (product.price < min) return false;
      } else if (product.price < min || product.price > max) {
        return false;
      }
    }

    // Rating filter
    if (minRating && product.rating < parseFloat(minRating)) {
      return false;
    }

    return true;
  });

  // Show search results info
  showSearchResultsInfo();
  renderProducts();
}

// Show search results information
function showSearchResultsInfo() {
  const { searchTerm } = state.currentFilters;
  const resultsCount = state.filteredProducts.length;
  const totalCount = state.products.length;

  let resultsInfo = document.getElementById("searchResultsInfo");

  if (!resultsInfo) {
    resultsInfo = document.createElement("div");
    resultsInfo.id = "searchResultsInfo";
    resultsInfo.className = "mb-4 p-3 bg-blue-50 rounded-lg";
    elements.productsGrid.parentElement.insertBefore(
      resultsInfo,
      elements.productsGrid
    );
  }

  if (searchTerm) {
    if (resultsCount === 0) {
      resultsInfo.innerHTML = `
        <div class="flex items-center justify-between">
          <div>
            <span class="font-semibold">No results found for "${searchTerm}"</span>
            <p class="text-sm text-gray-600">Try different keywords or clear filters</p>
          </div>
          <button onclick="clearSearchAndFilters()" class="text-blue-600 hover:text-blue-800 font-semibold">
            Clear Search
          </button>
        </div>
      `;
    } else {
      resultsInfo.innerHTML = `
        <div class="flex items-center justify-between">
          <div>
            <span class="font-semibold">${resultsCount} result${
        resultsCount === 1 ? "" : "s"
      } found</span>
            <p class="text-sm text-gray-600">for "${searchTerm}"</p>
          </div>
          <button onclick="clearSearch()" class="text-blue-600 hover:text-blue-800 font-semibold">
            Clear Search
          </button>
        </div>
      `;
    }
    resultsInfo.classList.remove("hidden");
  } else {
    resultsInfo.classList.add("hidden");
  }
}

// Handle category changes
function handleCategoryChange(checkbox) {
  if (checkbox.checked) {
    state.currentFilters.categories.push(checkbox.value);
  } else {
    state.currentFilters.categories = state.currentFilters.categories.filter(
      (cat) => cat !== checkbox.value
    );
  }
  performSearch();
}

// Handle price range changes
function handlePriceChange(radio) {
  state.currentFilters.priceRange = radio.value;
  performSearch();
}

// Handle rating changes
function handleRatingChange(radio) {
  state.currentFilters.minRating = radio.value;
  performSearch();
}

// Clear both search and all filters
function clearSearchAndFilters() {
  clearSearch();
  clearFilters();
}

// Render products grid
function renderProducts() {
  if (state.filteredProducts.length === 0) {
    const { searchTerm } = state.currentFilters;

    if (searchTerm) {
      // Search-specific empty state
      elements.productsGrid.innerHTML = `
        <div class="col-span-3 text-center py-12">
          <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
          <h3 class="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
          <p class="text-gray-500 mb-4">We couldn't find any products matching "${searchTerm}"</p>
          <div class="space-x-4">
            <button onclick="clearSearch()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
              Clear Search
            </button>
            <button onclick="clearSearchAndFilters()" class="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
              Clear All Filters
            </button>
          </div>
        </div>
      `;
    } else {
      // General empty state (filters applied)
      elements.productsGrid.innerHTML = `
        <div class="col-span-3 text-center py-12">
          <i class="fas fa-filter text-6xl text-gray-300 mb-4"></i>
          <h3 class="text-xl font-semibold text-gray-700 mb-2">No products match your filters</h3>
          <p class="text-gray-500 mb-4">Try adjusting your filters to see more products</p>
          <button onclick="clearFilters()" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Clear All Filters
          </button>
        </div>
      `;
    }
    return;
  }

  elements.productsGrid.innerHTML = state.filteredProducts
    .map((product) => createProductCard(product))
    .join("");
}

// Clear all filters
function clearFilters() {
  // Clear category checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = false;
  });

  // Clear price radios
  document
    .querySelectorAll('input[type="radio"][name="price"]')
    .forEach((radio) => {
      radio.checked = false;
    });

  // Clear rating radios
  document
    .querySelectorAll('input[type="radio"][name="rating"]')
    .forEach((radio) => {
      radio.checked = false;
    });

  // Reset filter state
  state.currentFilters.categories = [];
  state.currentFilters.priceRange = null;
  state.currentFilters.minRating = null;

  // Reset sort
  elements.sortSelect.value = "default";

  // Reset products
  state.filteredProducts = [...state.products];

  // Hide search results info
  const resultsInfo = document.getElementById("searchResultsInfo");
  if (resultsInfo) {
    resultsInfo.classList.add("hidden");
  }

  renderProducts();
}

// Create product card HTML
function createProductCard(product) {
  // Highlight search term in product name and description
  const highlightedName = highlightSearchTerm(
    product.name,
    state.currentFilters.searchTerm
  );
  const highlightedDescription = highlightSearchTerm(
    product.description,
    state.currentFilters.searchTerm
  );

  return `
    <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div class="relative">
        <img src="${product.image}" alt="${
    product.name
  }" class="w-full h-48 object-contain pt-2">
        ${
          !product.inStock
            ? `
          <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span class="bg-red-500 text-white px-3 py-1 rounded">Out of Stock</span>
          </div>
        `
            : ""
        }
        <div class="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-sm">
          ${product.rating} ★
        </div>
      </div>
      
      <div class="p-4">
        <h3 class="font-semibold text-lg mb-2">${highlightedName}</h3>
        <p class="text-gray-600 text-sm mb-3 line-clamp-2">${highlightedDescription}</p>
        <div class="flex items-center justify-between">
          <span class="text-2xl font-bold text-green-600">$${
            product.price
          }</span>
          <div class="flex space-x-2">
            <button 
              onclick="viewProduct(${product.id})"
              class="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
              title="View Details"
            >
              <i class="fas fa-eye"></i>
            </button>
            <button 
              onclick="addToCart(${product.id})"
              ${!product.inStock ? "disabled" : ""}
              class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors ${
                !product.inStock ? "opacity-50 cursor-not-allowed" : ""
              }"
              title="Add to Cart"
            >
              <i class="fas fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Highlight search terms in text
function highlightSearchTerm(text, searchTerm) {
  if (!searchTerm || !text) return text;

  const regex = new RegExp(`(${escapeRegex(searchTerm)})`, "gi");
  return text.replace(
    regex,
    '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
  );
}

// Escape special characters for regex
function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Filter products based on selected filters
function filterProducts() {
  // Update filter state from UI
  state.currentFilters.categories = Array.from(
    document.querySelectorAll('input[type="checkbox"]:checked')
  ).map((cb) => cb.value);

  state.currentFilters.priceRange = document.querySelector(
    'input[name="price"]:checked'
  )?.value;

  state.currentFilters.minRating = document.querySelector(
    'input[name="rating"]:checked'
  )?.value;

  performSearch();
}

// Update the HTML to use the new handler functions
document.addEventListener("DOMContentLoaded", function () {
  // Update price radio buttons
  document.querySelectorAll('input[name="price"]').forEach((radio) => {
    radio.onchange = function () {
      handlePriceChange(this);
    };
  });

  // Update rating radio buttons
  document.querySelectorAll('input[name="rating"]').forEach((radio) => {
    radio.onchange = function () {
      handleRatingChange(this);
    };
  });
});

// Sort products
function sortProducts() {
  const sortBy = elements.sortSelect.value;

  state.filteredProducts.sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "name":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  renderProducts();
}

// Cart functionality (keep your existing cart functions)
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product || !product.inStock) return;

  const existingItem = state.cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push({
      ...product,
      quantity: 1,
    });
  }

  saveCart();
  updateCartCount();

  // FIX: Update cart items in real-time if cart sidebar is open
  if (!elements.cartSidebar.classList.contains("translate-x-full")) {
    renderCartItems();
  }

  showNotification(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartCount();
  renderCartItems();
}

function updateCartQuantity(productId, change) {
  const item = state.cart.find((item) => item.id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      updateCartCount();
      renderCartItems(); // This should already work, but keeping it for completeness
    }
  }
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(state.cart));
}

function updateCartCount() {
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  elements.cartCount.textContent = count;
}

function toggleCart() {
  const isCartOpen = elements.cartSidebar.classList.toggle("translate-x-full");
  if (!isCartOpen) {
    // When cart is opened (translate-x-full is removed)
    renderCartItems();
  }
}

function renderCartItems() {
  const total = state.cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  elements.cartTotal.textContent = `$${total.toFixed(2)}`;

  if (state.cart.length === 0) {
    elements.cartItems.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-shopping-cart text-6xl text-gray-300 mb-4"></i>
        <p class="text-gray-500">Your cart is empty</p>
      </div>
    `;
    return;
  }

  elements.cartItems.innerHTML = state.cart
    .map(
      (item) => `
      <div class="flex items-center space-x-4 py-4 border-b">
        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded">
        <div class="flex-1">
          <h4 class="font-semibold">${item.name}</h4>
          <p class="text-green-600 font-bold">$${item.price}</p>
          <div class="flex items-center space-x-2 mt-2">
            <button onclick="updateCartQuantity(${item.id}, -1)" class="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300">
              -
            </button>
            <span class="font-semibold">${item.quantity}</span>
            <button onclick="updateCartQuantity(${item.id}, 1)" class="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300">
              +
            </button>
          </div>
        </div>
        <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 p-2">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `
    )
    .join("");
}

// Product modal
function viewProduct(productId) {
  const product = state.products.find((p) => p.id === productId);

  elements.modalContent.innerHTML = `
    <div class="flex justify-between items-start mb-4">
      <h3 class="text-2xl font-bold">${product.name}</h3>
      <button onclick="closeModal()" class="text-gray-500 hover:text-gray-700">
        <i class="fas fa-times text-xl"></i>
      </button>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <img src="${product.image}" alt="${
    product.name
  }" class="w-full rounded-lg">
      
      <div>
        <div class="mb-4">
          <span class="text-3xl font-bold text-green-600">$${
            product.price
          }</span>
          <div class="flex items-center space-x-3 mt-3 text-sm text-gray-700">
            <!-- Rating -->
            <div class="flex items-center bg-blue-100 text-blue-800 px-2 py-1 rounded-md font-medium ">
                <i class="fas fa-star mr-1"></i> ${product.rating}
            </div>

            <!-- Reviews -->
            <div class="flex items-center bg-gray-100 text-gray-800 px-2 py-1 rounded-md">
                <i class="fas fa-comment-alt mr-1"></i> ${product.count} Reviews
            </div>

            <!-- Category -->
            <div class="flex items-center bg-green-100 text-green-800 px-2 py-1 rounded-md capitalize">
                <i class="fas fa-tag mr-1"></i> ${product.category}
            </div>
            </div>

        </div>

        <p class="text-gray-700 mb-4">${product.description}</p>

        <div class="mb-4">
          <h4 class="font-semibold mb-2">Specifications:</h4>
          <ul class="list-disc list-inside space-y-1 text-sm text-gray-600">
            ${product.specs.map((spec) => `<li>${spec}</li>`).join("")}
          </ul>
        </div>

        <div class="flex space-x-4">
          <button 
            onclick="addToCart(${product.id}); closeModal();"
            ${!product.inStock ? "disabled" : ""}
            class="flex-1 bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold ${
              !product.inStock ? "opacity-50 cursor-not-allowed" : ""
            }"
          >
            ${!product.inStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  `;

  elements.productModal.classList.remove("hidden");
}

function closeModal() {
  elements.productModal.classList.add("hidden");
}

// Checkout
function checkout() {
  if (state.cart.length === 0) {
    showNotification("Your cart is empty!");
    return;
  }

  showNotification("Order placed successfully!");
  state.cart = [];
  saveCart();
  updateCartCount();
  renderCartItems();
  toggleCart();
}

// Utility functions
function showNotification(message) {
  // Create notification element
  const notification = document.createElement("div");
  notification.className =
    "fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300";
  notification.textContent = message;

  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.classList.remove("translate-x-full");
  }, 100);

  // Animate out and remove
  setTimeout(() => {
    notification.classList.add("translate-x-full");
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Initialize the app
init();
