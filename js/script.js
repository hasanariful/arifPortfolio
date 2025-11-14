//Typing text animation-----------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const typingTextElement = document.querySelector(".typingText");
  const words = ["Web Designer", "Web Developer", "Problem Solver"];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const typeEffect = () => {
    const currentWord = words[wordIndex];
    typingTextElement.textContent = isDeleting
      ? currentWord.substring(0, charIndex - 1)
      : currentWord.substring(0, charIndex + 1);

    isDeleting ? charIndex-- : charIndex++;

    let typingSpeed = isDeleting ? 50 : 100;

    if (!isDeleting && charIndex === currentWord.length) {
      typingSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500;
    }

    setTimeout(typeEffect, typingSpeed);
  };

  setTimeout(typeEffect, 1000);
});


//Animate on scroll initialize---------------------------------------
AOS.init({
  once: true,
  duration: 800,
});


// Star Animation-------------------------------------------------------
const universeBg = document.getElementById("universeBg");
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
universeBg.appendChild(canvas);

let width = 0, height = 0;
let stars = [];
let lastTime = 0;
let animationId = null;

const BASE_SPEED = 60;          // average pixels per second
const STAR_COUNT = 120;         // number of stars I want to show
const MAX_DELTA = 0.05;         // max frame delta for stability issue
const TWINKLE_SPEED = 2;        // how fast twinkle happens
const MIN_RADIUS = 0.4;         // smallest star radius
const MAX_RADIUS = 2.2;         // largest star radius

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = Math.max(document.body.scrollHeight, window.innerHeight);

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(1, 0, 0, 1, 0, 0); 
  ctx.scale(dpr, dpr);

  initStars();
}

function initStars() {
  stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * (MAX_RADIUS - MIN_RADIUS) + MIN_RADIUS,
      baseSpeed: BASE_SPEED * (0.5 + Math.random()), 
      opacity: Math.random() * 0.7 + 0.3,
      phase: Math.random() * Math.PI * 2, 
    });
  }
}

function animate(time) {
  if (!lastTime) lastTime = time;
  let delta = (time - lastTime) / 1000;
  if (delta > MAX_DELTA) delta = MAX_DELTA; 
  lastTime = time;

  ctx.clearRect(0, 0, width, height);

  const twinkleTime = time * 0.001 * TWINKLE_SPEED;

  for (let s of stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(twinkleTime + s.phase);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${s.opacity * twinkle})`;
    ctx.fill();

    s.x -= s.baseSpeed * delta;
    if (s.x < -s.radius) {
      s.x = width + s.radius;
      s.y = Math.random() * height;
    }
  }

  animationId = requestAnimationFrame(animate);
}

function startUniverse() {
  cancelAnimationFrame(animationId);
  lastTime = 0;
  resizeCanvas();
  requestAnimationFrame(animate);
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(startUniverse, 250);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(animationId);
  } else {
    startUniverse();
  }
});

window.addEventListener("load", startUniverse);


//Animated circular progress bars-------------------------------------
const PROGRESS_DURATION = 1500;
const DELAY_BETWEEN = 100;
const CIRCUMFERENCE = 314;

function isInViewport(el) {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

function animateProgress(circle) {
  const percent = parseInt(circle.getAttribute("data-percent"));
  const bar = circle.querySelector(".progressBar");
  const text = circle.querySelector(".progressText");
  const offset = CIRCUMFERENCE - (CIRCUMFERENCE * percent) / 100;

  let currentProg = 0;
  const step = percent / (PROGRESS_DURATION / 16);
  bar.style.transition = "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)";

  const interval = setInterval(() => {
    currentProg += step;
    if (currentProg >= percent) {
      currentProg = percent;
      clearInterval(interval);
    }
    text.textContent = `${Math.round(currentProg)}%`;
  }, 16);

  bar.style.strokeDashoffset = offset;
  circle.setAttribute("data-animated", "true");
}

function resetProgress(circle) {
  const bar = circle.querySelector(".progressBar");
  const text = circle.querySelector(".progressText");
  bar.style.strokeDashoffset = CIRCUMFERENCE;
  text.textContent = "0%";
  circle.setAttribute("data-animated", "false");
}

function handleScroll() {
  document.querySelectorAll(".progressCircle").forEach((circle, index) => {
    const inView = isInViewport(circle);
    const animated = circle.getAttribute("data-animated") === "true";

    if (inView && !animated) {
      setTimeout(() => animateProgress(circle), index * DELAY_BETWEEN);
    } else if (!inView && animated) {
      resetProgress(circle);
    }
  });
}

window.addEventListener("load", handleScroll);
window.addEventListener("scroll", handleScroll);


// Animated counters---------------------------------------------
function animateCounters() {
  document.querySelectorAll(".counterNumber").forEach((counter) => {
    const target = +counter.getAttribute("data-target");
    const current = +counter.innerText;
    const increment = target / 100;

    if (isInViewport(counter) && !counter.classList.contains("counted")) {
      counter.classList.add("counted");
      let value = 0;
      const updateCounter = () => {
        value += increment;
        if (value < target) {
          counter.innerText = Math.floor(value);
          requestAnimationFrame(updateCounter);
        } else {
          counter.innerText = target;
        }
      };
      updateCounter();
    }

    if (!isInViewport(counter) && counter.classList.contains("counted")) {
      counter.classList.remove("counted");
      counter.innerText = "0";
    }
  });
}

window.addEventListener("scroll", animateCounters);
window.addEventListener("load", animateCounters);


// Load More Less More functionality-----------------------------------------
const projectItems = document.querySelectorAll(".projectItem");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const lessMoreBtn = document.getElementById("lessMoreBtn");
const itemsPerLoad = 3;
let visibleCount = 3;

function updateProjects() {
  projectItems.forEach((item, index) => {
    if (index < visibleCount) {
      item.classList.remove("d-none");
    } else {
      item.classList.add("d-none");
    }
  });

  loadMoreBtn.classList.toggle("d-none", visibleCount >= projectItems.length);
  lessMoreBtn.classList.toggle("d-none", visibleCount <= itemsPerLoad);
}

loadMoreBtn.addEventListener("click", () => {
  visibleCount = Math.min(visibleCount + itemsPerLoad, projectItems.length);
  updateProjects();
});

lessMoreBtn.addEventListener("click", () => {
  visibleCount = Math.max(visibleCount - itemsPerLoad, itemsPerLoad);
  updateProjects();
});

updateProjects();


// Thank you message------------------------------------------------
const form = document.getElementById("contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    setTimeout(() => {
      form.style.display = "none";
      document.getElementById("thankYouMessage").style.display = "block";
    }, 500);
  });
}
