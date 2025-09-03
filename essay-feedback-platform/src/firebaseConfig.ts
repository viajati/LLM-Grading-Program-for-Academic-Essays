import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyDv-P5h6VKuvYXeNCY-FE6oHP8-jATdRy0",
    authDomain: "llm-essay-feedback-01.firebaseapp.com",
    projectId: "llm-essay-feedback-01",
    storageBucket: "llm-essay-feedback-01.appspot.com",
    messagingSenderId: "811941768761",
    appId: "1:811941768761:web:4a638bbd2ac001964b67e8",
    measurementId: "G-RC8DGV6RWL"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };