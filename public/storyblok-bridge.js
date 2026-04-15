const { StoryblokBridge } = window;
const storyblokInstance = new StoryblokBridge(
	{preventClicks: true}
);
 
storyblokInstance.on(['published', 'change'], () => {
	window.location.reload(true);
});