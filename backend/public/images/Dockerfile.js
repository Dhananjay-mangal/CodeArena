FROM node:22 
RUN apt-get update && apt-get install -y time && rm -rf /var/lib/apt/lists/* 
WORKDIR /usr/src/sandbox