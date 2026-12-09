const axios = require("axios");
const User = require("../models/User");
const GitHubProfile = require("../models/GitHubProfile");

const analyzeGithub = async (req, res) => {
  try {
    // gets the user from database. and stores that in a user variable and
    // then get checked if it has githubAccessToken
    // if not it says github is not connected
    // idk this "+githubAccessToken" in select 1 gap
    const user = await User.findById(req.userId).select("+githubAccessToken");
    if (!user?.githubAccessToken) {
      return res.status(400).json({ message: "github not connected" });
    }

    // this is an axios config to simplify the api fetching process
    // once a config is ready then we just have to use a method
    // and route params to send any api request
    const gh = axios.create({
      baseURL: "https://api.github.com",
      headers: {
        Authorization: `Bearer ${user.githubAccessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    // whenever we fetch anything we get a reposne then to get the main data
    // we do response.data so in here we just do
    // const { data: repos } = await apiFetch; in this
    // we are getting the data only from the response then we are renaming or naming the data repos directly
    const { data: repos } = await gh.get("/user/repos", {
      params: { sort: "pushed", per_page: 100 },
    });

    // stores all repos languages
    const languageTotals = {};
    // stores all frameworks from all repos
    const frameworks = new Set();
    // stores detailed repos object
    const repoDocs = [];

    for (const repo of repos) {
      if (repo.fork) continue; // this ignores forked repos -> forked repos
      //  means copied projects or the creator of the repo is someone else

      // same as before just getting languages used in projects
      const { data: langs } = await gh.get(
        `/repos/${repo.full_name}/languages`,
      );

      for (const [lang, bytes] of Object.entries(langs)) {
        languageTotals[lang] = (languageTotals[lang] || 0) + bytes;
      }

      // sort fn in js decides which element to comes first
      // if we write in (a,b) => b[1] - a[1] then its decsending
      // if we write in (a,b) => a[1] - b[1] then its ascsending
      // then the first [0] selects the pair with most bytes
      // the second one is to get the name of language the store that in the
      // variable primaryLanguage
      const primaryLanguage =
        Object.entries(langs).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      try {
        // same as above just to get packages in a repo if available
        const { data: pkg } = await gh.get(
          `/repos/${repo.full_name}/contents/package.json`,
        );

        // pkg.content is an base64 string
        // that gets converted into buffer code
        // then the .toString() fn converts that into
        // readable string but its still string
        // then the JSON.parse converts that into an readable json
        const content = JSON.parse(
          Buffer.from(pkg.content, "base64").toString(),
        );

        const deps = { ...content.dependencies, ...content.devDependencies };
        const Frameworks = [
          // Frontend
          "react",
          "next",
          "next.js",
          "vue",
          "nuxt",
          "nuxt.js",
          "angular",
          "@angular/core",
          "svelte",
          "sveltekit",
          "@sveltejs/kit",
          "solid-js",
          "solid-start",
          "qwik",
          "@builder.io/qwik",
          "astro",
          "gatsby",
          "remix",
          "@remix-run/react",
          "preact",
          "lit",
          "alpinejs",
          "ember",
          "ember-cli",
          "backbone",
          "mithril",
          "marko",
          "meteor",
          "stencil",
          "htmx",

          // Backend
          "express",
          "express.js",
          "nestjs",
          "@nestjs/core",
          "fastify",
          "koa",
          "hapi",
          "@hapi/hapi",
          "adonisjs",
          "@adonisjs/core",
          "hono",
          "elysia",
          "elysiajs",
          "nitro",
          "h3",
          "sails",
          "sails.js",
          "loopback",
          "@loopback/core",
          "feathers",
          "feathersjs",
          "meteor",
          "restify",
          "polka",
          "redwoodjs",
          "@redwoodjs/core",
          "blitz",
          "blitz.js",
          "waku",
          "t3",
          "create-t3-app",

          // Full-stack
          "next",
          "nuxt",
          "remix",
          "sveltekit",
          "astro",
          "meteor",
          "redwoodjs",
          "blitz",
          "solid-start",
          "analog",
          "@analogjs/platform",
          "tanstack-start",
          "@tanstack/react-start",

          // CSS and UI frameworks
          "tailwindcss",
          "bootstrap",
          "bulma",
          "foundation",
          "semantic-ui",
          "semantic-ui-react",
          "materialize-css",
          "material-ui",
          "@mui/material",
          "antd",
          "ant-design",
          "chakra-ui",
          "@chakra-ui/react",
          "mantine",
          "@mantine/core",
          "shadcn",
          "daisyui",
          "flowbite",
          "vuetify",
          "quasar",
          "primevue",
          "primeng",
          "element-plus",
          "naive-ui",
          "ark-ui",
          "radix-ui",
          "@radix-ui/react",
          "headlessui",
          "@headlessui/react",
          "framer-motion",
          "motion",
          "styled-components",
          "emotion",
          "@emotion/react",
          "vanilla-extract",
          "linaria",
          "panda-css",
          "unocss",

          // Mobile
          "react-native",
          "expo",
          "ionic",
          "@ionic/react",
          "@ionic/angular",
          "nativescript",
          "@nativescript/core",
          "capacitor",
          "@capacitor/core",
          "cordova",
          "phonegap",
          "framework7",
          "onsenui",
          "tamagui",
          "nativewind",
          "lynx",

          // Desktop
          "electron",
          "tauri",
          "@tauri-apps/api",
          "nw",
          "nw.js",
          "neutralinojs",
          "proton-native",
          "react-desktop",
          "wails",

          // WebGL, 3D and game
          "three",
          "babylonjs",
          "@babylonjs/core",
          "aframe",
          "playcanvas",
          "pixi.js",
          "phaser",
          "melonjs",
          "excalibur",
          "kontra",
          "matter-js",
          "cannon-es",
          "rapier",
          "@react-three/fiber",
          "react-three",
          "troisjs",
          "cesium",
          "mapbox-gl",
          "deck.gl",

          // Testing frameworks
          "jest",
          "vitest",
          "mocha",
          "jasmine",
          "ava",
          "tap",
          "playwright",
          "@playwright/test",
          "cypress",
          "webdriverio",
          "selenium-webdriver",
          "puppeteer",
          "testcafe",
          "nightwatch",
          "detox",
          "appium",

          // State management
          "redux",
          "@reduxjs/toolkit",
          "zustand",
          "jotai",
          "recoil",
          "mobx",
          "pinia",
          "vuex",
          "xstate",
          "valtio",
          "nanostores",

          // API and RPC
          "graphql",
          "apollo-server",
          "@apollo/server",
          "type-graphql",
          "trpc",
          "@trpc/server",
          "grpc",
          "@grpc/grpc-js",
          "orpc",
          "graphql-yoga",
          "mercurius",

          // Python frameworks
          "django",
          "flask",
          "fastapi",
          "starlette",
          "tornado",
          "bottle",
          "pyramid",
          "sanic",
          "quart",
          "falcon",
          "litestar",
          "reflex",
          "streamlit",
          "gradio",
          "dash",
          "nicegui",
          "panel",
          "flet",

          // Java frameworks
          "spring",
          "spring-boot",
          "quarkus",
          "micronaut",
          "play-framework",
          "vert.x",
          "struts",
          "jakarta-ee",
          "java-ee",
          "dropwizard",
          "helidon",

          // PHP frameworks
          "laravel",
          "symfony",
          "codeigniter",
          "cakephp",
          "yii",
          "phalcon",
          "slim",
          "lumen",
          "zend",
          "laminas",
          "fuelphp",

          // Ruby frameworks
          "rails",
          "ruby-on-rails",
          "sinatra",
          "hanami",
          "padrino",
          "grape",

          // .NET frameworks
          "asp.net",
          "asp.net-core",
          "blazor",
          "nancy",
          "orchardcore",
          "abp",
          "dotnet",

          // Go frameworks
          "gin",
          "echo",
          "fiber",
          "beego",
          "revel",
          "buffalo",
          "iris",
          "chi",
          "gorilla",
          "goframe",

          // Rust frameworks
          "actix-web",
          "axum",
          "rocket",
          "warp",
          "poem",
          "salvo",
          "leptos",
          "yew",
          "dioxus",
          "sycamore",

          // Other
          "phoenix",
          "elixir",
          "play",
          "ktor",
          "koin",
          "compose",
          "flutter",
          "swiftui",
          "uikit",
          "jetpack-compose",
        ];
        Frameworks.forEach((f) => {
          if (deps[f]) frameworks.add(f);
        });
      } catch {
        // package.json nahi hai, koi problem nahi
      }

      repoDocs.push({
        name: repo.name,
        description: repo.description,
        languages: new Map(Object.entries(langs)),
        primaryLanguage,
        topics: repo.topics || [],
        stars: repo.stargazers_count,
        isFork: repo.fork,
        pushedAt: repo.pushed_at,
      });
    }

    const topLanguages = Object.entries(languageTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([lang]) => lang);

    const profile = await GitHubProfile.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        repos: repoDocs,
        languages: new Map(Object.entries(languageTotals)),
        topLanguages,
        frameworks: [...frameworks],
        totalRepos: repoDocs.length,
        totalStars: repoDocs.reduce((sum, r) => sum + r.stars, 0),
        analyzedAt: new Date(),
      },
      { upsert: true, new: true },
    );

    res.json(profile);
  } catch (err) {
    console.error("GitHub analysis error:", err.message);
    console.error("Failed URL:", err.config?.url);
    res.status(500).json({ message: "Could not analyze GitHub profile" });
  }
};

module.exports = { analyzeGithub };
