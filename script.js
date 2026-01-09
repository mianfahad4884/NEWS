/* --- CONFIGURATION --- */
const DB_KEY = 'global_wire_news_db'; // The name of our storage box in the browser

/* --- 1. DATA MANAGER (The "Database") --- */

// Helper: Fetch all articles
function getArticles() {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : [];
}

// Helper: Save a new list of articles
function saveData(articles) {
    localStorage.setItem(DB_KEY, JSON.stringify(articles));
}

/* --- 2. ADMIN PAGE LOGIC (Uploading) --- */

function handleUpload(event) {
    event.preventDefault(); // Stop the page from reloading
    
    // 1. Grab values from the HTML form
    const title = document.getElementById('inp-title').value;
    const image = document.getElementById('inp-img').value;
    const category = document.getElementById('inp-cat').value;
    const bodyText = document.getElementById('inp-body').value;

    // 2. Create the Article Object
    const newArticle = {
        id: Date.now(), // Creates a unique ID based on the exact millisecond
        title: title,
        image: image,
        category: category,
        content: bodyText,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };

    // 3. Add to the list
    const articles = getArticles();
    articles.unshift(newArticle); // Add to the TOP of the list (newest first)
    
    // 4. Save to LocalStorage
    saveData(articles);

    // 5. Success & Redirect
    alert('Story Published to the Wire!');
    window.location.href = 'index.html'; // Send user to homepage
}

/* --- 3. HOMEPAGE LOGIC (Displaying) --- */

function loadHomePage() {
    const articles = getArticles();
    const heroSlot = document.getElementById('hero-slot');
    const feedSlot = document.getElementById('latest-news-feed');

    // Scenario A: No news yet
    if (articles.length === 0) {
        // Leave the default "Waiting for Content" HTML alone
        return;
    }

    // Scenario B: We have news!
    
    // --- 1. Populate the HERO (Top Story - Index 0) ---
    const hero = articles[0]; // The newest one
    
    // If user provided an image, use it. Otherwise use a placeholder color.
    const heroImgHTML = hero.image 
        ? `<img src="${hero.image}" class="hero-img">` 
        : `<div class="hero-img-placeholder"></div>`;

    heroSlot.innerHTML = `
        <a href="article.html?id=${hero.id}">
            ${heroImgHTML}
            <div class="hero-content">
                <span class="category-tag">${hero.category}</span>
                <h2>${hero.title}</h2>
                <p>${hero.content.substring(0, 150)}...</p> </div>
        </a>
    `;

    // --- 2. Populate THE WIRE (The rest of the stories) ---
    feedSlot.innerHTML = ''; // Clear the "loading" skeleton
    
    // Loop through the rest (skipping the first one, which is already the hero)
    for (let i = 1; i < articles.length; i++) {
        const art = articles[i];
        
        // Default thumbnail if none provided
        const thumbSrc = art.image ? art.image : 'https://placehold.co/150x100?text=News';

        const itemHTML = `
            <div class="feed-item">
                <img src="${thumbSrc}" class="feed-thumb">
                <div class="feed-text">
                    <span class="category-tag" style="font-size:10px;">${art.category}</span>
                    <a href="article.html?id=${art.id}">
                        <h3>${art.title}</h3>
                    </a>
                    <div class="feed-meta">${art.date}</div>
                </div>
            </div>
        `;
        feedSlot.innerHTML += itemHTML;
    }
}

/* --- 4. ARTICLE PAGE LOGIC (Reading) --- */

function loadSingleArticle() {
    // 1. Get the ID from the URL (e.g., ...?id=1704857322)
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        document.getElementById('art-title').innerText = "Error: No Article ID found.";
        return;
    }

    // 2. Find the specific article in our database
    const articles = getArticles();
    const article = articles.find(a => a.id == id);

    if (!article) {
        document.getElementById('art-title').innerText = "404: Article Not Found";
        return;
    }

    // 3. Inject the data into the HTML
    document.getElementById('art-category').innerText = article.category;
    document.getElementById('art-title').innerText = article.title;
    document.getElementById('art-date').innerText = article.date;
    
    // Use innerText to preserve line breaks but prevent HTML injection
    document.getElementById('art-content').innerText = article.content; 

    // Handle Image
    const imgEl = document.getElementById('art-img');
    if (article.image) {
        imgEl.src = article.image;
        imgEl.style.display = 'block';
    } else {
        imgEl.style.display = 'none';
    }
}