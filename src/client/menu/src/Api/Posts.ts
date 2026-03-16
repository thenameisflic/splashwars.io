import { checkStatus } from "../../utils";

export interface Post {
  content: string;
  createdAt: Date;
  excerpt: string;
  id: number;
  imageUrl: string;
  title: string;
}

export const findAll = (): Promise<Post[]> =>
  fetch(
    'https://splash-wars.firebaseio.com/flamelink/environments/production/content/post/en-US.json?orderBy="createdAt"'
  )
    .then(checkStatus)
    .then(r => r.json())
    .then(response => {
      const posts = [] as Post[];
      Object.keys(response).forEach(key => posts.push(response[key]));
      const postsWithDates = posts.map(p => ({
        ...p,
        createdAt: new Date(p.createdAt)
      }));
      return postsWithDates.reverse();
    });
