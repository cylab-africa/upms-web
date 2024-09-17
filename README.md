# Upanzi Program Management System  
The Upanzi Program Management System is a robust platform designed to streamline the organization and management of programs. It consumed the API gateway in the Backend API repo. This project is written in JS using the nextJS framework. 


## Getting Started

First, run the development server:

```bash
npm run dev
# or 
yarn dev
```

## How to run the application
- Open [http://localhost:3005](http://localhost:3005) with your browser to run the application locally.
- Open [https://example.com](https://example.com/) 
with your browser to run the deployed version online

## Deployment
To deploy this project you can use the Dockerfile in the repository to create a new docker image.
```bash
docker build -t ceb-frontend:latest .
docker run -p 3005:3000 ceb-frontend:latest 
```
[More Docker Help](https://docs.docker.com/build/)

## Wireframes
Before coding the pages, we first created the wireframes of our pages using [figma](https://www.figma.com/best-practices/guide-to-developer-handoff/components-styles-and-documentation/)
- You can find [wireframes here](https://example.com/prototype) 
