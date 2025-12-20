# TechLand Ecommerce Web

A modern, responsive ecommerce web application built with vanilla JavaScript and Tailwind CSS, featuring product browsing, search, filtering, and shopping cart functionality.

![TechLand Ecommerce](https://img.shields.io/badge/TechLand-Ecommerce-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC)

LIVE DEMO: https://techland-ecommerce.vercel.app/

## 🚀 Features

### 🛍️ Product Management
- **Product Catalog**: Display products from FakeStore API with images, prices, and ratings
- **Product Search**: Real-time search with debouncing and search term highlighting
- **Product Filtering**: Filter by category, price range, and rating
- **Product Sorting**: Sort by price (low-high, high-low), rating, and name
- **Product Details**: Modal view with detailed product information

### 🛒 Shopping Cart
- **Add/Remove Items**: Easy cart management with quantity controls
- **Persistent Storage**: Cart data saved in localStorage
- **Real-time Updates**: Instant cart count and total updates
- **Sidebar Cart**: Slide-in cart panel for quick access

### 🎨 User Interface
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Design**: Clean, professional interface with smooth animations
- **Loading States**: Elegant loading spinners and error handling
- **Notifications**: Toast notifications for user actions

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS
- **Icons**: Font Awesome 6
- **API**: FakeStore API for product data
- **Storage**: localStorage for cart persistence

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rubaiyatxeren/TechLand-Ecommerce-Web-via-API-HTML-CSS-JS.git
   cd techland-ecommerce
   ```

2. **Set up the development environment**

   The project uses Tailwind CSS. Make sure you have Node.js installed, then:

   ```bash
   # Install Tailwind CSS
   npm install -D tailwindcss
   
   # Build CSS (if using Tailwind CLI)
   npx tailwindcss -i ./src/input.css -o ./dist/output.css --watch
   ```

## 🚀 Usage

### Basic Setup
1. Open `index.html` in a web browser
2. The application will automatically load products from the FakeStore API
3. Start browsing and adding products to your cart

### Key Functionalities

#### 🔍 Search Products
- Use the search bar at the top to find products
- Search matches product titles, categories, and descriptions
- Press ESC to clear search
- Real-time results with debouncing

#### 🎯 Filter Products
- **Categories**: Filter by product categories (automatically generated from API)
- **Price Range**: Filter by price brackets ($0-500, $500-1000, etc.)
- **Rating**: Filter by minimum star rating (4★+, 3★+)

#### 📊 Sort Products
- Sort by: Price (Low to High), Price (High to Low), Rating, Name

#### 🛒 Cart Management
- Click the cart icon to open the sidebar
- Adjust quantities with +/- buttons
- Remove items with trash icon
- Proceed to checkout (simulated)

## 🎨 Customization

### Adding New Categories
The application automatically generates category filters based on the API response. To add custom categories, modify the `mapCategory` function in `app.js`:

```javascript
function mapCategory(apiCat) {
  const categoryMap = {
    "men's clothing": "fashion",
    "women's clothing": "fashion", 
    "electronics": "electronics",
    "jewelery": "accessory"
    // Add new mappings here
  };
  return categoryMap[apiCat] || "other";
}
```

### Styling
The project uses Tailwind CSS. Customize the design by modifying classes in the HTML or extending the Tailwind configuration.

## 🔧 API Integration

This project uses the [FakeStore API](https://fakestoreapi.com/) for product data. The application:

- Fetches products on page load
- Transforms API data to match internal structure
- Handles loading states and errors gracefully
- Supports all standard API endpoints


## 🌟 Performance Features

- **Debounced Search**: Reduces API calls and improves performance
- **Efficient Rendering**: Only re-renders necessary components
- **Local Storage**: Persistent cart without server calls
- **Image Optimization**: Proper sizing and lazy loading ready

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Known Issues

- FakeStore API occasionally has CORS issues in some browsers
- Image loading might be slow depending on API response times
- No actual payment integration (checkout is simulated)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [FakeStore API](https://fakestoreapi.com/) for providing test product data
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Font Awesome](https://fontawesome.com/) for the beautiful icons

## 📞 Support

If you have any questions or issues, please open an issue on GitHub or contact the development team.

---

**Happy Shopping!** 🛍️
