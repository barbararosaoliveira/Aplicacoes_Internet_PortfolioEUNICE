(function () {
    "use strict";

    // 1. Guarda o ID da atividade no sessionStorage ao clicar em "Share your experience"
    var btnShare = document.getElementById("share-link");
    if (btnShare && typeof idDaAtividade !== "undefined") {
        btnShare.addEventListener("click", function () {
            sessionStorage.setItem("eunice-portfolio-activity", idDaAtividade);
        });
    }

    // 2. Botão "Show more / Show less"
    var longText = document.getElementById("activity-long-text");
    var btnToggle = document.getElementById("btn-toggle-description");

    if (longText && btnToggle && longText.innerHTML !== "") {
        longText.style.display = "none";
        btnToggle.style.display = "inline-block";
        btnToggle.setAttribute("aria-expanded", "false");

        btnToggle.addEventListener("click", function () {
            var isExpanded = btnToggle.getAttribute("aria-expanded") === "true";

            if (isExpanded) {
                longText.style.display = "none";
                btnToggle.setAttribute("aria-expanded", "false");
                btnToggle.innerHTML = "Show more &darr;";
            } else {
                longText.style.display = "block";
                btnToggle.setAttribute("aria-expanded", "true");
                btnToggle.innerHTML = "Show less &uarr;";
            }
        });
    }

    // 3. Lightbox da galeria (gallery-link-1 a gallery-link-6)
    var galleryLinks = [];
    for (var i = 1; i <= 6; i++) {
        var link = document.getElementById("gallery-link-" + i);
        if (link) {
            galleryLinks.push(link);
        }
    }

    if (galleryLinks.length > 0) {
        var currentIndex = 0;

        var overlay = document.createElement("div");
        overlay.className = "lightbox-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Image preview");
        overlay.style.display = "none";

        overlay.innerHTML =
            '<button type="button" class="lightbox-close" aria-label="Close">&times;</button>' +
            '<button type="button" class="lightbox-prev" aria-label="Previous image">&lsaquo;</button>' +
            '<div class="lightbox-content">' +
                '<img class="lightbox-img" src="" alt="">' +
                '<p class="lightbox-caption"></p>' +
            '</div>' +
            '<button type="button" class="lightbox-next" aria-label="Next image">&rsaquo;</button>';

        document.body.appendChild(overlay);

        var imgEl = overlay.querySelector(".lightbox-img");
        var captionEl = overlay.querySelector(".lightbox-caption");
        var btnClose = overlay.querySelector(".lightbox-close");
        var btnPrev = overlay.querySelector(".lightbox-prev");
        var btnNext = overlay.querySelector(".lightbox-next");

        function showImage(index) {
            currentIndex = (index + galleryLinks.length) % galleryLinks.length;
            var currentLink = galleryLinks[currentIndex];
            var thumbImg = currentLink.querySelector("img");

            imgEl.src = currentLink.getAttribute("href");
            imgEl.alt = thumbImg ? thumbImg.getAttribute("alt") : "";
            captionEl.textContent = imgEl.alt;
            overlay.style.display = "flex";
        }

        function closeLightbox() {
            overlay.style.display = "none";
            imgEl.src = "";
        }

        for (var j = 0; j < galleryLinks.length; j++) {
            (function (idx) {
                galleryLinks[idx].addEventListener("click", function (event) {
                    event.preventDefault();
                    showImage(idx);
                });
            })(j);
        }

        btnClose.addEventListener("click", closeLightbox);
        btnPrev.addEventListener("click", function () {
            showImage(currentIndex - 1);
        });
        btnNext.addEventListener("click", function () {
            showImage(currentIndex + 1);
        });

        overlay.addEventListener("click", function (event) {
            if (event.target === overlay) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (overlay.style.display === "none") {
                return;
            }
            if (event.key === "Escape") {
                closeLightbox();
            } else if (event.key === "ArrowLeft") {
                showImage(currentIndex - 1);
            } else if (event.key === "ArrowRight") {
                showImage(currentIndex + 1);
            }
        });
    }
})();