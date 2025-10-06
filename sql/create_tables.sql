CREATE TABLE meals (
    mealId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    mealName VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
	categoryId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoryName VARCHAR(50) NOT NULL
);

CREATE TABLE ingredients (
	ingredientId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ingredientName VARCHAR(50) NOT NULL,
	measurement VARCHAR(20) NOT NULL
);

CREATE TABLE users (
	userId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login VARCHAR(50) NOT NULL,
	password VARCHAR(50) NOT NULL,
	email VARCHAR(100) NOT NULL,
	isGranted BOOLEAN NOT NULL DEFAULT false,
	resetPasswordLink VARCHAR(200),
	temporaryPassword VARCHAR(50)
);
ALTER TABLE users
	ADD COLUMN isActivated BOOLEAN,
	ADD COLUMN activationLink TEXT;
ALTER TABLE users
ALTER COLUMN resetPasswordLink TYPE TEXT USING password::TEXT;

select * from users;

CREATE TABLE recipes (
	recipeId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	categoryId INTEGER NOT NULL,
	authorId INTEGER NOT NULL,
	mealId INTEGER NOT NULL,
	datePublished DATE NOT NULL,
	timeToCook INTEGER NOT NULL,
	instruction TEXT NOT NULL,
	title TEXT NOT NULL,
	isApproved BOOLEAN NOT NULL DEFAULT false,
	FOREIGN KEY (categoryId) REFERENCES categories(categoryId),
	FOREIGN KEY (authorId) REFERENCES users(userId),
	FOREIGN KEY (mealId) REFERENCES meals(mealId)
);

CREATE TABLE recipe_ingredients (
	riId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	recipeId INTEGER NOT NULL,
	ingredientId INTEGER,
	quantity INTEGER NOT NULL,
	FOREIGN KEY (recipeId) REFERENCES recipes(recipeId),
	FOREIGN KEY (ingredientId) REFERENCES ingredients(ingredientId)
);

CREATE TABLE images (
	imageId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	recipeId INTEGER NOT NULL,
	uri TEXT NOT NULL,
	description TEXT,
	FOREIGN KEY (recipeId) REFERENCES recipes(recipeId)
);

CREATE TABLE saved (
	savedId INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	userId INTEGER NOT NULL,
	recipeId INTEGER NOT NULL,
	FOREIGN KEY (userId) REFERENCES users(userId),
	FOREIGN KEY (recipeId) REFERENCES recipes(recipeId)
);