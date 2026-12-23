// ==========================================================================
// Theme Toggle & Navigation
// ==========================================================================
const themeBtn = document.getElementById('themeBtn');
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

// Scroll Progress Bar
let bar = document.querySelector('.bar');
window.addEventListener('scroll', () => {
    let scrollTop = window.scrollY;
    let docHeight = document.documentElement.scrollHeight - window.innerHeight;
    let scrollPercent = (scrollTop / docHeight) * 100;
    bar.style.width = scrollPercent + "%";
});

// Mobile Menu Toggle
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.querySelector('.nav-links');

menuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  menuBtn.classList.toggle('active');
  navLinks.classList.toggle('active');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  const clickedInsideMenu = menuBtn.contains(e.target) || navLinks.contains(e.target);

  if (!clickedInsideMenu) {
    menuBtn.classList.remove('active');
    navLinks.classList.remove('active');
  }
});

// Close menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menuBtn.classList.remove('active');
    navLinks.classList.remove('active');
  });
});


// ==========================================================================
// GSAP Scroll-Driven Canvas Frames Animation + Text Overlay
// ==========================================================================
gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("hero-canvas");
const context = canvas.getContext("2d");

// تحسين: دعم الشاشات عالية الدقة (Retina/High DPI) لكي لا تبدو الصور ضبابية
function setCanvasSize() {
    const dpr = window.devicePixelRatio || 1;
    // زيادة حجم الكانفاس الداخلي بناءً على دقة الشاشة
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
}
setCanvasSize();

// تحسين: استخدام requestAnimationFrame لمنع ثقل المتصفح عند تغيير حجم النافذة
let resizeTimeout;
window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeTimeout);
    resizeTimeout = requestAnimationFrame(() => {
        setCanvasSize();
        render(); 
    });
});

const frameCount = 216; 
const currentFrame = (index) =>
    `frames/frame_${index.toString().padStart(3, "0")}.webp`;

const images = [];
const frames = {
    frame: 1
};

// تحميل الصور مسبقاً
for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
}

function updateTextOverlay(frameNumber) {
    const text1 = document.querySelector('.text-1');
    const text2 = document.querySelector('.text-2');
    const text3 = document.querySelector('.text-3');

    // المعلومة الأولى: 10 إلى 75
    if (text1) {
        if (frameNumber >= 10 && frameNumber <= 75) {
            text1.classList.add('active');
        } else {
            text1.classList.remove('active');
        }
    }

    // إصلاح: المعلومة الثانية تظهر من الفريم 90 إلى 135 (لترك فجوة بينها وبين النص الثالث)
    if (text2) {
        if (frameNumber >= 90 && frameNumber <= 135) {
            text2.classList.add('active');
        } else {
            text2.classList.remove('active');
        }
    }

    // إصلاح: المعلومة الثالثة تظهر من الفريم 150 إلى 205 (يبدأ بعد اختفاء النص الثاني)
    if (text3) {
        if (frameNumber >= 150 && frameNumber <= 205) {
            text3.classList.add('active');
        } else {
            text3.classList.remove('active');
        }
    }
}

function render() {
    const img = images[frames.frame - 1];
    // التأكد من أن الصورة تم تحميلها بالكامل قبل رسمها لمنع الأخطاء
    if (!img || !img.complete) return;

    // مسح الإطار السابق
    context.clearRect(0, 0, canvas.width, canvas.height);

    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.max(hRatio, vRatio); // محاكاة object-fit: cover

    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;

    context.drawImage(
        img,
        0,
        0,
        img.width,
        img.height,
        centerShift_x,
        centerShift_y,
        img.width * ratio,
        img.height * ratio
    );

    updateTextOverlay(frames.frame);
}

images[0].onload = render;

// ربط تغيير الإطارات بسكرول الماوس عبر GSAP ScrollTrigger
gsap.to(frames, {
    frame: frameCount,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        onUpdate: render
    }
});