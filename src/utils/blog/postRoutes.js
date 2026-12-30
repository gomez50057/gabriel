import { normalizeName } from "@/utils/normalizeName";
import { blogPosts } from "./blogData";

const posts = new Map(blogPosts.map(post => [normalizeName(post.name), post]));

export const findPost = name => posts.get(name);
export const postParams = () => Array.from(posts.keys(), name => ({ name }));

export const coverWidth = 1200;
export const coverHeight = 630;
