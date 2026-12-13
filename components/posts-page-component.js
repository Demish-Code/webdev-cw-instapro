import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { sanitizeHtml, formatTimeAgo } from "../helpers.js";

export function renderPostsPageComponent({ appEl, onLikeClick }) {
  const postsHtml = posts
    .map(function (post) {
      const likesCount = post.likes ? post.likes.length : 0;
      let likesText = "0";

      if (likesCount === 1) {
        likesText = sanitizeHtml(post.likes[0].name);
      } else if (likesCount > 1) {
        likesText = `${sanitizeHtml(post.likes[post.likes.length - 1].name)} и еще ${likesCount - 1}`;
      }

      return `
        <li class="post">
          <div class="post-header" data-user-id="${post.user.id}">
            <img src="${post.user.imageUrl}" class="post-header__user-image">
            <p class="post-header__user-name">${sanitizeHtml(post.user.name)}</p>
          </div>
          <div class="post-image-container">
            <img class="post-image" src="${post.imageUrl}">
          </div>
          <div class="post-likes">
            <button data-post-id="${post.id}" data-is-liked="${post.isLiked}" class="like-button">
              <img src="./assets/images/${post.isLiked ? "like-active.svg" : "like-not-active.svg"}">
            </button>
            <p class="post-likes-text">
              Нравится: <strong>${likesText}</strong>
            </p>
          </div>
          <p class="post-text">
            <span class="user-name">${sanitizeHtml(post.user.name)}</span>
            ${sanitizeHtml(post.description)}
          </p>
          <p class="post-date">
            ${formatTimeAgo(post.createdAt)}
          </p>
        </li>
      `;
    })
    .join("");

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <ul class="posts">
        ${postsHtml}
      </ul>
    </div>
  `;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  for (const userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", function () {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  for (const likeButtonEl of document.querySelectorAll(".like-button")) {
    likeButtonEl.addEventListener("click", function () {
      const postId = likeButtonEl.dataset.postId;
      const isLiked = likeButtonEl.dataset.isLiked === "true";

      if (!user) {
        alert("Лайкать посты могут только авторизованные пользователи");
        return;
      }

      onLikeClick({ postId: postId, isLiked: isLiked });
    });
  }
}