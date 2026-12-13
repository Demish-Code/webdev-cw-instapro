import {
  getPosts,
  getUserPosts,
  addPost,
  likePostApi,
  dislikePostApi,
} from "./api.js";
import { renderAddPostPageComponent } from "./components/add-post-page-component.js";
import { renderAuthPageComponent } from "./components/auth-page-component.js";
import {
  ADD_POSTS_PAGE,
  AUTH_PAGE,
  LOADING_PAGE,
  POSTS_PAGE,
  USER_POSTS_PAGE,
} from "./routes.js";
import { renderPostsPageComponent } from "./components/posts-page-component.js";
import { renderUserPostsPageComponent } from "./components/user-posts-page-component.js";
import { renderLoadingPageComponent } from "./components/loading-page-component.js";
import {
  getUserFromLocalStorage,
  removeUserFromLocalStorage,
  saveUserToLocalStorage,
} from "./helpers.js";

export let user = getUserFromLocalStorage();
export let page = null;
export let posts = [];

export const getToken = function () {
  const token = user ? `Bearer ${user.token}` : undefined;
  return token;
};

export const logout = function () {
  user = null;
  removeUserFromLocalStorage();
  goToPage(POSTS_PAGE);
};

export const goToPage = function (newPage, data) {
  if (
    [
      POSTS_PAGE,
      AUTH_PAGE,
      ADD_POSTS_PAGE,
      USER_POSTS_PAGE,
      LOADING_PAGE,
    ].includes(newPage)
  ) {
    if (newPage === ADD_POSTS_PAGE) {
      page = user ? ADD_POSTS_PAGE : AUTH_PAGE;
      return renderApp();
    }

    if (newPage === POSTS_PAGE) {
      page = LOADING_PAGE;
      renderApp();

      return getPosts({ token: getToken() })
        .then(function (newPosts) {
          page = POSTS_PAGE;
          posts = newPosts;
          renderApp();
        })
        .catch(function (error) {
          console.error(error);
          goToPage(POSTS_PAGE);
        });
    }

    if (newPage === USER_POSTS_PAGE) {
      page = LOADING_PAGE;
      renderApp();

      return getUserPosts({ token: getToken(), userId: data.userId })
        .then(function (newPosts) {
          page = USER_POSTS_PAGE;
          posts = newPosts;
          renderApp();
        })
        .catch(function (error) {
          console.error(error);
          goToPage(POSTS_PAGE);
        });
    }

    page = newPage;
    renderApp();
    return;
  }

  throw new Error("страницы не существует");
};

function handleLikeClick({ postId, isLiked }) {
  const apiMethod = isLiked ? dislikePostApi : likePostApi;

  apiMethod({ token: getToken(), id: postId })
    .then(function (updatedPost) {
      posts = posts.map(function (post) {
        if (post.id === updatedPost.id) {
          return updatedPost;
        }
        return post;
      });
      renderApp();
    })
    .catch(function (error) {
      alert("Не удалось обновить лайк, попробуйте позже");
    });
}

const renderApp = function () {
  const appEl = document.getElementById("app");

  if (page === LOADING_PAGE) {
    return renderLoadingPageComponent({
      appEl: appEl,
      user: user,
      goToPage: goToPage,
    });
  }

  if (page === AUTH_PAGE) {
    return renderAuthPageComponent({
      appEl: appEl,
      setUser: function (newUser) {
        user = newUser;
        saveUserToLocalStorage(user);
        goToPage(POSTS_PAGE);
      },
      user: user,
      goToPage: goToPage,
    });
  }

  if (page === ADD_POSTS_PAGE) {
    return renderAddPostPageComponent({
      appEl: appEl,
      onAddPostClick: function ({ description, imageUrl }) {
        addPost({
          token: getToken(),
          description: description,
          imageUrl: imageUrl,
        })
          .then(function () {
            goToPage(POSTS_PAGE);
          })
          .catch(function (error) {
            alert(error.message);
          });
      },
    });
  }

  if (page === POSTS_PAGE) {
    return renderPostsPageComponent({
      appEl: appEl,
      onLikeClick: handleLikeClick,
    });
  }

  if (page === USER_POSTS_PAGE) {
    return renderUserPostsPageComponent({
      appEl: appEl,
      onLikeClick: handleLikeClick,
    });
  }
};

goToPage(POSTS_PAGE);