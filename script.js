// NASA APOD API configuration
const API_KEY = 'cZ7v2g2zZehjCYnZMWTiwEfbKif2knt28XWD7NJ7';
const BASE_URL = 'https://api.nasa.gov/planetary/apod';

// DOM elements
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');
const singleView = document.getElementById('singleView');
const weeklyView = document.getElementById('weeklyView');
const apodCardElement = document.getElementById('apodCard');
const todayBtn = document.getElementById('todayBtn');
const weekBtn = document.getElementById('weekBtn');
const randomBtn = document.getElementById('randomBtn');
const apodImage = document.getElementById('apodImage');
const apodVideo = document.getElementById('apodVideo');
const videoSource = document.getElementById('videoSource');
const apodTitle = document.getElementById('apodTitle');
const apodDate = document.getElementById('apodDate');
const apodExplanation = document.getElementById('apodExplanation');
const weekTitle = document.getElementById('weekTitle');
const weeklyGrid = document.getElementById('weeklyGrid');

// Utility functions
function showLoading() {
    loadingElement.classList.remove('hidden');
    errorElement.classList.add('hidden');
    singleView.classList.add('hidden');
    weeklyView.classList.add('hidden');
}

function showError() {
    loadingElement.classList.add('hidden');
    errorElement.classList.remove('hidden');
    singleView.classList.add('hidden');
    weeklyView.classList.add('hidden');
}

function showSingleView() {
    loadingElement.classList.add('hidden');
    errorElement.classList.add('hidden');
    singleView.classList.remove('hidden');
    weeklyView.classList.add('hidden');
}

function showWeeklyView() {
    loadingElement.classList.add('hidden');
    errorElement.classList.add('hidden');
    singleView.classList.add('hidden');
    weeklyView.classList.remove('hidden');
}

function setActiveButton(activeBtn) {
    // Remove active class from all buttons
    document.querySelectorAll('.btn').forEach(btn => btn.classList.remove('active'));
    // Add active class to the clicked button
    activeBtn.classList.add('active');
}

function formatDate(date) {
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
}

function generateRandomDate() {
    const startDate = new Date(1995, 5, 16); // APOD started on June 16, 1995
    const endDate = new Date();
    const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
    return new Date(randomTime);
}

function generateRandomWeek() {
    const startDate = new Date(1995, 5, 16); // APOD started on June 16, 1995
    const endDate = new Date();
    const randomTime = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
    const randomDate = new Date(randomTime);
    
    // Generate 7 days starting from the random date
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(randomDate);
        date.setDate(date.getDate() + i);
        weekDates.push(date);
    }
    return weekDates;
}

function getWeekDates(startDate = null) {
    const dates = [];
    const start = startDate || new Date();
    
    // Get 7 days starting from the start date
    for (let i = 0; i < 7; i++) {
        const date = new Date(start);
        date.setDate(date.getDate() - i); // Go backwards to get past 7 days
        dates.push(date);
    }
    
    return dates.reverse(); // Return in chronological order
}

function formatDateForAPI(date) {
    return date.toISOString().split('T')[0];
}

// API call function
async function fetchAPOD(date = null) {
    try {
        showLoading();
        
        let url = `${BASE_URL}?api_key=${API_KEY}`;
        if (date) {
            url += `&date=${formatDateForAPI(date)}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message || 'API returned an error');
        }
        
        displayAPOD(data);
        
    } catch (error) {
        console.error('Error fetching APOD data:', error);
        showError();
    }
}

// Fetch weekly APOD data
async function fetchWeeklyAPOD(dates) {
    try {
        showLoading();
        
        const promises = dates.map(date => {
            const url = `${BASE_URL}?api_key=${API_KEY}&date=${formatDateForAPI(date)}`;
            return fetch(url).then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            });
        });
        
        const results = await Promise.allSettled(promises);
        
        const weeklyData = results
            .filter(result => result.status === 'fulfilled' && !result.value.error)
            .map(result => result.value);
        
        if (weeklyData.length === 0) {
            throw new Error('No valid data found for the selected week');
        }
        
        displayWeeklyAPOD(weeklyData, dates[0]);
        
    } catch (error) {
        console.error('Error fetching weekly APOD data:', error);
        showError();
    }
}

// Display APOD data
function displayAPOD(data) {
    // Update title
    apodTitle.textContent = data.title || '제목 없음';
    
    // Update date
    const date = new Date(data.date);
    apodDate.textContent = formatDate(date);
    
    // Update explanation
    apodExplanation.textContent = data.explanation || '설명이 없습니다.';
    
    // Handle media (image or video)
    const mediaUrl = data.url;
    const mediaType = data.media_type;
    
    // Hide both media elements first
    apodImage.style.display = 'none';
    apodVideo.style.display = 'none';
    
    if (mediaType === 'video') {
        // Show video
        videoSource.src = mediaUrl;
        apodVideo.load(); // Reload video source
        apodVideo.style.display = 'block';
    } else {
        // Show image (default)
        apodImage.src = mediaUrl;
        apodImage.alt = data.title || 'APOD Image';
        apodImage.style.display = 'block';
        
        // Add error handling for image loading
        apodImage.onerror = function() {
            console.error('Error loading image:', mediaUrl);
            apodImage.alt = '이미지를 불러올 수 없습니다';
        };
    }
    
    showSingleView();
}

// Display weekly APOD data
function displayWeeklyAPOD(dataArray, startDate) {
    // Update week title
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    
    weekTitle.textContent = `${formatDate(startDate)} - ${formatDate(endDate)}`;
    
    // Clear previous content
    weeklyGrid.innerHTML = '';
    
    // Create cards for each day
    dataArray.forEach((data, index) => {
        const card = createWeeklyCard(data, index);
        weeklyGrid.appendChild(card);
    });
    
    showWeeklyView();
}

// Create weekly card element
function createWeeklyCard(data, index) {
    const card = document.createElement('div');
    card.className = 'weekly-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    const mediaContainer = document.createElement('div');
    mediaContainer.className = 'weekly-media-container';
    
    const content = document.createElement('div');
    content.className = 'weekly-content';
    
    // Handle media (image or video)
    if (data.media_type === 'video') {
        const video = document.createElement('video');
        video.className = 'weekly-video';
        video.controls = true;
        video.muted = true;
        
        const source = document.createElement('source');
        source.src = data.url;
        source.type = 'video/mp4';
        
        video.appendChild(source);
        mediaContainer.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.className = 'weekly-image';
        img.src = data.url;
        img.alt = data.title || 'APOD Image';
        img.loading = 'lazy';
        
        img.onerror = function() {
            console.error('Error loading image:', data.url);
            img.alt = '이미지를 불러올 수 없습니다';
        };
        
        mediaContainer.appendChild(img);
    }
    
    // Create content
    const title = document.createElement('h3');
    title.className = 'weekly-title';
    title.textContent = data.title || '제목 없음';
    
    const date = document.createElement('p');
    date.className = 'weekly-date';
    date.textContent = formatDate(new Date(data.date));
    
    const explanation = document.createElement('p');
    explanation.className = 'weekly-explanation';
    explanation.textContent = data.explanation || '설명이 없습니다.';
    
    content.appendChild(title);
    content.appendChild(date);
    content.appendChild(explanation);
    
    card.appendChild(mediaContainer);
    card.appendChild(content);
    
    // Add click to view full size
    card.addEventListener('click', () => {
        displayAPOD(data);
        setActiveButton(todayBtn);
    });
    
    return card;
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Load today's APOD on page load
    setActiveButton(todayBtn);
    fetchAPODWithLoading();
});

// Add some additional functionality for better UX
document.addEventListener('keydown', (event) => {
    // Press 'T' key for today's APOD
    if (event.key.toLowerCase() === 't' && !event.ctrlKey && !event.altKey) {
        todayBtn.click();
    }
    // Press 'W' key for weekly view
    else if (event.key.toLowerCase() === 'w' && !event.ctrlKey && !event.altKey) {
        weekBtn.click();
    }
    // Press 'R' key to get random APOD
    else if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.altKey) {
        randomBtn.click();
    }
});

// Add click to reload functionality for error state
errorElement.addEventListener('click', () => {
    if (todayBtn.classList.contains('active')) {
        fetchAPOD();
    } else if (weekBtn.classList.contains('active')) {
        const weekDates = getWeekDates();
        fetchWeeklyAPOD(weekDates);
    } else {
        const randomDate = generateRandomDate();
        fetchAPOD(randomDate);
    }
});

// Add loading state management for better UX
let isLoading = false;

// Enhanced fetch function with loading state
async function fetchAPODWithLoading(date = null) {
    if (isLoading) return;
    
    isLoading = true;
    todayBtn.disabled = true;
    weekBtn.disabled = true;
    randomBtn.disabled = true;
    
    try {
        await fetchAPOD(date);
    } finally {
        isLoading = false;
        todayBtn.disabled = false;
        weekBtn.disabled = false;
        randomBtn.disabled = false;
    }
}

// Enhanced weekly fetch function with loading state
async function fetchWeeklyAPODWithLoading(dates) {
    if (isLoading) return;
    
    isLoading = true;
    todayBtn.disabled = true;
    weekBtn.disabled = true;
    randomBtn.disabled = true;
    
    try {
        await fetchWeeklyAPOD(dates);
    } finally {
        isLoading = false;
        todayBtn.disabled = false;
        weekBtn.disabled = false;
        randomBtn.disabled = false;
    }
}

// Update button click handlers
todayBtn.addEventListener('click', () => {
    if (!isLoading) {
        setActiveButton(todayBtn);
        fetchAPODWithLoading();
    }
});

weekBtn.addEventListener('click', () => {
    if (!isLoading) {
        setActiveButton(weekBtn);
        const weekDates = getWeekDates();
        fetchWeeklyAPODWithLoading(weekDates);
    }
});

randomBtn.addEventListener('click', () => {
    if (!isLoading) {
        setActiveButton(randomBtn);
        const randomDate = generateRandomDate();
        fetchAPODWithLoading(randomDate);
    }
});

// Update the initial load
document.addEventListener('DOMContentLoaded', () => {
    setActiveButton(todayBtn);
    fetchAPODWithLoading();
});

// Add keyboard accessibility
document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
        if (event.target === randomBtn) {
            event.preventDefault();
            randomBtn.click();
        }
    }
});

// Add touch support for mobile
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (event) => {
    touchStartY = event.changedTouches[0].screenY;
});

document.addEventListener('touchend', (event) => {
    touchEndY = event.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe up - cycle through views
            if (todayBtn.classList.contains('active')) {
                weekBtn.click();
            } else if (weekBtn.classList.contains('active')) {
                randomBtn.click();
            } else {
                todayBtn.click();
            }
        } else {
            // Swipe down - go back to previous view
            if (randomBtn.classList.contains('active')) {
                weekBtn.click();
            } else if (weekBtn.classList.contains('active')) {
                todayBtn.click();
            } else {
                randomBtn.click();
            }
        }
    }
}
