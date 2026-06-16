import { Locator, Page } from '@playwright/test';

export class ProjectPageObjects {
  readonly page: Page;

  // Page Login
  readonly btnLoginWithOkta: Locator;
  readonly oktaSignInHeading: Locator;
  readonly inputIdentifier: Locator;
  readonly btnOktaNext: Locator;
  readonly inputPassword: Locator;
  readonly btnSignIn: Locator;
  readonly errorMessage: Locator;
  readonly errorDenied: Locator;
  readonly btnRequestAccess: Locator;
  readonly btnLoginRegister: Locator;

  // Dashboard
  readonly bgSurfaceNeutralPrimary: Locator;
  readonly tableWorkspacces: Locator;
  readonly btnSettings: Locator;
  readonly btnLogout: Locator;
  readonly btnUpdatePicture: Locator;
  readonly btnSendFeedback: Locator;
  readonly btnAllWorkspaces: Locator;
  readonly btnAll: Locator;
  readonly btnOnGoing: Locator;
  readonly btnCompleted: Locator;
  readonly btnEditProject: Locator;
  readonly btnArchived: Locator;
  readonly btnManageTeamMember: Locator;
  readonly archivePopup: Locator;
  readonly btnArchiveDone: Locator;
  readonly btnEllipsis: Locator;
  readonly reGenLoading: Locator;
  readonly searchTextbox: Locator;
  readonly searchResultLabel: Locator;
  readonly projectItem: Locator;

  // Manage team members popup
  readonly txtAddTeamMember: Locator;
  readonly btnRdGroup: Locator;
  readonly btnRemoveMember: Locator;

  // Delete project popup
  readonly btnDeleteProject: Locator;
  readonly deleteProjectPopup: Locator;
  readonly btnConfirmDelete: Locator;
  readonly btnCancelDelete: Locator;

  // Preset kits
  readonly btnCreateNewWorkspace: Locator;
  readonly btnProposalResponse: Locator;
  readonly btnProjectDelivery: Locator;
  readonly btnStartFromScratch: Locator;
  readonly iconUploadFile: Locator;
  //readonly btnUploadFromDevice: Locator;
  readonly btnUploadFromDeviceSOW: Locator;
  readonly btnUploadFromDeviceRFP: Locator;
  readonly btnUploadFile: Locator;
  readonly btnClosePresetkit: Locator;
  readonly txtAgent: Locator;
  readonly btnBringMeToProject: Locator;
  readonly btnLetRoll: Locator;
  readonly checkboxMindset: Locator;
  readonly checkboxAmbition: Locator;
  readonly btnAddTeamMember: Locator;
  readonly btnAddTeamMemberFromScratch: Locator;

  // Create a project popup (Start from Scratch)
  readonly listClientName: Locator;
  readonly listFocusedMarket: Locator;
  readonly listServiceCategory: Locator;
  readonly txtProjectObjective: Locator;
  readonly txtClientName: Locator;
  readonly ddFocusMarket: Locator;
  readonly focusMarketSearch: Locator;
  readonly txtServiceCategory: Locator;
  readonly btnBuildProject: Locator;
  readonly btnDoneAndGoToProject: Locator;

  // First Login tooltip
  readonly btnContinue: Locator;
  readonly btnCreateRdWorkspace: Locator;
  readonly presetkitTooltip: Locator;
  readonly btnTooltipBriefing: Locator;
  readonly btnNext: Locator;
  readonly btnDone: Locator;
  readonly btnExploreNow: Locator;

  // Edit project popup
  readonly txtProjectName: Locator;
  readonly btnSave: Locator;

  // Left menu
  readonly leftMenu: Locator;
  readonly btnHome: Locator;
  readonly menuMindsets: Locator;
  readonly menuBriefing: Locator;
  readonly menuAmbition: Locator;
  readonly menuEcosystems: Locator;
  readonly menuRelationshipPlatform: Locator;
  readonly menuRelationshipBlueprint: Locator;
  readonly menuExperienceMap: Locator;
  readonly menuEnablementPlan: Locator;
  readonly menuAudienceFramework: Locator;
  readonly menuImpactFramework: Locator;
  readonly btnSeeAllMeodules: Locator;

  // RD Toolbox
  readonly btnMindsetOff: Locator;
  readonly btnAmbitionOff: Locator;
  readonly btnSet: Locator;
  readonly rdToolboxPopup: Locator;

  // Briefing
  readonly chatbotDataGenerated: Locator;
  readonly agentClarifyClient: Locator;
  readonly overviewCompetitorLandscape: Locator;
  readonly overviewCustomerLandscape: Locator;
  readonly overviewClientBusinessLandscape: Locator;
  readonly chatBriefing: Locator;
  readonly btnChatBriefingSend: Locator;
  readonly competitorLandscapeTab: Locator;
  readonly customerLandscapeTab: Locator;
  readonly clientBusinessLandscapeTab: Locator;
  readonly btnellipsisBriefing: Locator;
  readonly competitorSetting: Locator;
  readonly competitorSettingSave: Locator;
  readonly competitorSearch: Locator;
  readonly reGenLoadingKeyTalkingPoint: Locator;
  readonly reGenLoadingMarketshare: Locator;
  readonly targetpersona: Locator;
  readonly btnEditComponentBriefing: Locator;
  readonly btnSaveComponentBriefing: Locator;
  readonly reGenerateButton: Locator;
  readonly reGenerateMenuItem: Locator;
  readonly btnBacktoBriefingOverview: Locator;

  // Mindsets
  readonly mindsetItem: Locator;
  readonly influencerItem: Locator;
  readonly influencerTab: Locator;
  readonly primaryTab: Locator;
  readonly personalProfileTab: Locator;
  readonly cognitiveProfileTab: Locator;
  readonly categoryPreferenceTab: Locator;
  readonly purchaseDynamicsTab: Locator;
  readonly channelsTouchpointsTab: Locator;
  readonly btnEditMindset: Locator;
  readonly chatMindset: Locator;
  readonly btnChatMindsetSend: Locator;
  readonly genNewMindsetLoading: Locator;
  readonly nameLoading: Locator;
  readonly btnBackToMindsetOverview: Locator;
  readonly btnEllipsisMindset: Locator;
  readonly txtMindsetName: Locator;
  readonly inputMindsetAvatar: Locator;
  readonly btnSaveMindset: Locator;

  // Ambition
  readonly ambitionPageTitle: Locator;
  readonly ambitionSummaryTitle: Locator;
  readonly ambitionSummaryAddLink: Locator;
  readonly ambitionSummaryEllipsis: Locator;
  readonly pillarBusinessCard: Locator;
  readonly pillarBrandCard: Locator;
  readonly pillarCustomerCard: Locator;
  readonly pillarTechDataCard: Locator;
  readonly objectivesTitle: Locator;
  readonly objectivesEditLink: Locator;
  readonly objectivesEllipsis: Locator;
  readonly chatAmbition: Locator;
  readonly btnChatAmbitionSend: Locator;
  readonly ambitionChatUnavailable: Locator;
  readonly btnToggleAmbitionChatPanel: Locator;
  readonly subMenuAmbitionBusiness: Locator;
  readonly subMenuAmbitionBrand: Locator;
  readonly subMenuAmbitionCustomer: Locator;
  readonly subMenuAmbitionTechData: Locator;

  readonly ellipsisDropdown: Locator;
  readonly editProjectTitle: Locator;
  readonly manageTeamMembersTitle: Locator;
  readonly fileInput: Locator;

  constructor(page: Page) {
    this.page = page;

    // Page Login
    this.btnLoginWithOkta = page.getByRole('button', { name: 'Login with Okta' });
    this.oktaSignInHeading = page.getByRole('heading', { name: 'Sign In' });
    this.inputIdentifier = page.locator('input[name="identifier"]');
    this.btnOktaNext = page.locator('//input[@value="Next"]');
    this.inputPassword = page.locator('input[name="credentials.passcode"]');
    this.btnSignIn = page.locator('//input[@class="button button-primary"]');
    this.errorMessage = page.locator('xpath=//div[@class="okta-form-infobox-error infobox infobox-error"]');
    this.errorDenied = page.locator('//h6[@class="text-headline-m leading-130 text-text-main-error text-center"]');
    this.btnRequestAccess = page.locator("//p[.=' Request Access ']");
    this.btnLoginRegister = page.locator('//a[@href="/sign-up"]');

    // Dashboard
    this.bgSurfaceNeutralPrimary = page.locator('.bg-surface-neutral-primary');
    this.tableWorkspacces = page.locator('//*[@id="__nuxt"]/div[1]/main/div[3]');
    this.btnSettings = page.locator('//img[@class="block object-center object-cover size-5 rounded-full"]');
    this.btnLogout = page.locator("//*[contains(text(),'Logout')]");
    this.btnUpdatePicture = page.locator("//*[contains(text(),'Upload picture')]");
    this.btnEditProject = page.locator("//p[normalize-space(.)='Edit project']");
    this.btnSendFeedback = page.locator("//*[local-name()='svg' and @class='w-6']");
    this.btnAllWorkspaces = page.locator("//div[@class='relative cursor-pointer py-2.5']");
    this.btnAll = page.locator("//*[contains(text(),' All')]");
    this.btnOnGoing = page.locator("//*[contains(text(),' Ongoing')]");
    this.btnCompleted = page.locator("//*[contains(text(),' Completed')]");
    this.btnArchived = page.locator("//*[contains(text(),' Archived')]");
    this.btnManageTeamMember = page.locator("//p[normalize-space(.)='Manage team members']");
    this.archivePopup = page.locator("//*[contains(text(),'Archive the project')]");
    this.btnArchiveDone = page.locator("//button[.='Done']");
    this.btnEllipsis = page.locator("//*[local-name()='svg' and @class='w-6']");
    this.reGenLoading = page.locator("//div[@class='relative overflow-hidden bg-skeleton h-4 w-full mb-3']");
    this.searchTextbox = page.locator("//input[@placeholder='Search projects or users']");
    this.searchResultLabel = page.locator("//div[@class='font-light text-headline-l']");
    this.projectItem = page.locator("//div[@class='w-full p-8 gap-5 bg-surface-neutral-primary shadow-hover-button-black rounded-2xl flex items-center cursor-pointer']");

    // Delete project popup
    this.btnDeleteProject = page.locator("//*[contains(text(),' Delete project ')]");
    this.deleteProjectPopup = page.locator("//div[.='Delete Project']");
    this.btnConfirmDelete = page.locator("//button[.='Delete']");
    this.btnCancelDelete = page.locator("//button[.='Cancel']");


    // Preset kits
    this.btnCreateNewWorkspace = page.locator("//button[contains(., 'Create New Workspace')]");
    this.btnProposalResponse = page.locator("//*[contains(text(),'Proposal Response')]");
    this.btnProjectDelivery = page.locator("//*[contains(text(),'Project Delivery')]");
    this.btnStartFromScratch = page.locator("//*[contains(text(),'Start from Scratch')]");
    this.iconUploadFile = page.locator("//*[local-name()='svg' and @class='flex-shrink-0 !w-6 !h-6 cursor-pointer']");
    //this.btnUploadFromDevice = page.locator("//*[contains(text(),' Upload from Device ')]");
    this.btnUploadFromDeviceSOW = page.locator("//*[normalize-space()='SOW']/following::*[contains(normalize-space(.),'Upload from Device')][1]");
    this.btnUploadFromDeviceRFP = page.locator("//*[normalize-space()='RFP']/following::*[contains(normalize-space(.),'Upload from Device')][1]");
    this.btnUploadFile = page.locator("//button[contains(normalize-space(.),'Upload Files')]");
    this.btnClosePresetkit = page.locator("//div[@class='flex flex-col gap-2 absolute top-[52px] right-10 z-10 absolute top-[52px] right-10 z-10']");
    this.txtAgent = page.locator("//input[@placeholder='Upload SOW and RFP, or describe what you want to create']");
    this.btnBringMeToProject = page.locator("//button[contains(.,' Done, bring me to the project ')]");
    this.btnLetRoll = page.locator("//button[contains(.,\" Let's roll\" )]");
    this.checkboxMindset = page.locator("//div[normalize-space(.)='Mindsets']").first();
    this.checkboxAmbition = page.locator("//div[normalize-space(.)='Ambition']").first();
    this.btnAddTeamMember = page.locator("//*[local-name()='svg' and @class='w-5 h-5 text-white cursor-pointer']");
    this.btnAddTeamMemberFromScratch = page.locator("//*[contains(normalize-space(.),'Add team members')]/following::button[contains(@class,'bg-black/60')][1]");

    // Create a project popup (Start from Scratch)
    this.listClientName = page.locator("//input[@placeholder='Client Name']");
    this.listFocusedMarket = page.locator("//input[@placeholder='Focused Market']");
    this.listServiceCategory = page.locator("//input[@placeholder='Service Category']");
    this.txtProjectObjective = page.locator('id=project-objective');
    this.txtClientName = page.locator("//label[normalize-space()='Client name']/following-sibling::div//input");
    this.ddFocusMarket = page.locator("//label[normalize-space()='Focus market']/following-sibling::div//div[contains(@class,'cursor-pointer')]").first();
    this.focusMarketSearch = page.locator("//div[contains(@class,'fixed') and contains(@class,'z-modal') and .//ul]//input[@type='text']");
    this.txtServiceCategory = page.locator("//label[normalize-space()='Product or Service category']/following-sibling::div//input");
    this.btnBuildProject = page.locator("//button[.//p[normalize-space()='Build this project']]");
    this.btnDoneAndGoToProject = page.locator("//button[contains(normalize-space(.),'Done and go to project')]");

    // First Login tooltip
    this.btnContinue = page.locator('id=nxzN0oYCIa9_2');
    this.btnCreateRdWorkspace = page.locator('//*[@id="__nuxt"]/div[1]/main/div[2]/div/div/div/div[2]/button');
    this.presetkitTooltip = page.locator('//div[@class="flex flex-col gap-2.5 p-5 pt-2.5 w-[309px] items-start justify-center text-center"]');
    this.btnTooltipBriefing = page.locator("//p[.=' See how to unlock its power ']");
    this.btnNext = page.locator("//p[.=' Next ']");
    this.btnDone = page.locator("//p[.=' Done ']");
    this.btnExploreNow = page.locator("//p[.=' Explore Now ']");

    // Manage team members popup
    this.txtAddTeamMember = page.locator("//input[@placeholder='Input']");
    this.btnRdGroup = page.locator("//*[contains(text(),'RD Group')]");
    this.btnRemoveMember = page.locator("//*[local-name()='svg' and @class='w-6 cursor-pointer']");

    // Edit project popup
    this.txtProjectName = page.locator("//input[@placeholder='Project Name']");
    this.btnSave = page.getByRole('button', { name: 'Save', exact: true }).first();

    // Left menu
    this.leftMenu = page.locator("//div[@class='flex items-center cursor-pointer gap-0 justify-center']");
    this.btnHome = this.leftMenu.locator('button').first();
    this.menuMindsets = page.locator('//p[.="Mindsets (Beta)"]');
    this.menuBriefing = page.locator('//p[.="Briefing (Beta)"]');
    this.menuAmbition = page.locator('//p[.="Ambition (Beta)"]');
    this.menuEcosystems = page.locator("//p[.='Ecosystems']");
    this.menuRelationshipPlatform = page.locator("//p[.='Relationship Platform']");
    this.menuRelationshipBlueprint = page.locator("//p[.='Relationship Blueprint']");
    this.menuExperienceMap = page.locator("//p[.='Experience Map']");
    this.menuEnablementPlan = page.locator("//p[.='Enablement Plan']");
    this.menuAudienceFramework = page.locator("//p[.='Audience Framework']");
    this.menuImpactFramework = page.locator("//p[.='Impact Framework']");
    this.btnSeeAllMeodules = page.locator("//p[.=' See all modules in toolbox ']");

    // RD Toolbox
    // Each module section has a heading (e.g. "Mindsets (Beta)", "Ambition (Beta)") followed by a toggle.
    // The toggle is a <div> with `bg-surface-button-disabled` when OFF. We pick the first toggle after the heading.
    this.btnMindsetOff = page.locator("//*[normalize-space(.)='Mindsets (Beta)']/following::div[contains(@class,'bg-surface-button-disabled') and contains(@class,'rounded-full') and contains(@class,'cursor-pointer')][1]");
    this.btnAmbitionOff = page.locator("//*[normalize-space(.)='Ambition (Beta)']/following::div[contains(@class,'bg-surface-button-disabled') and contains(@class,'rounded-full') and contains(@class,'cursor-pointer')][1]");
    this.btnSet = page.locator("//p[.=' Set ']");
    this.rdToolboxPopup = page.locator("//div[contains(@class,'flex flex-col') and .//*[contains(text(),'RD Toolbox')]]").first();

    // Briefing
    this.chatbotDataGenerated = page.locator("//*[contains(text(),'Data is completely generated.')]");
    this.agentClarifyClient = page.locator("//img[contains(@src,'AI-Avatar')]").last();
    this.overviewCompetitorLandscape = page.locator("//p[.='Competitor Landscape']").locator('visible=true');
    this.overviewCustomerLandscape = page.locator("//p[.='Customer Landscape']").locator('visible=true');
    this.overviewClientBusinessLandscape = page.locator("//p[.='Client Business Landscape']").locator('visible=true');
    this.chatBriefing = page.locator("//input[@placeholder='Ask me anything']");
    this.btnChatBriefingSend = page.locator("//input[@placeholder='Ask me anything']/following-sibling::div[1]");
    this.competitorLandscapeTab = page.locator("//div[.='Competitor Landscape']");
    this.customerLandscapeTab = page.locator("//div[.='Customer Landscape']");
    this.clientBusinessLandscapeTab = page.locator("//div[.='Client Business Landscape']");
    this.btnellipsisBriefing = page.locator("//*[local-name()='svg' and @class='w-6']");
    this.competitorSetting = page.locator("//p[.=' Competitor Setting ']");
    this.competitorSettingSave = page.locator("//p[.=' Save ']");
    this.competitorSearch = page.locator("//input[@placeholder='Search competitors on BAV']");
    this.reGenLoadingKeyTalkingPoint = page.locator("//div[@class='relative overflow-hidden h-4 w-full mb-3 bg-[#545659]']");
    this.reGenLoadingMarketshare = page.locator("//div[@class='skeleton w-full h-[380px]']");
    this.targetpersona = page.locator("//div[@class='flex flex-col gap-2']");
    this.btnEditComponentBriefing = page.locator("//p[.=' Edit ']");
    this.btnSaveComponentBriefing = page.locator("//p[normalize-space(.)='Save']");
    this.reGenerateButton = page.locator("//button[@title='Refresh' and .//p[normalize-space(.)='Re-generate']]");
    // Re-generate option inside the ellipsis (...) dropdown menu on a component card
    this.reGenerateMenuItem = page.locator("//li[contains(@class,'cursor-pointer') and .//p[normalize-space(.)='Re-generate']]");
    this.btnBacktoBriefingOverview = page.locator("//div[contains(@class,'cursor-pointer') and .//p[normalize-space(.)='Back']]").first();

    // Mindsets
    this.mindsetItem = page.locator("//div[@class='size-fit mx-auto']");
    this.influencerItem = page.locator("//div[@class='w-[120px] flex flex-col gap-2 relative z-[2]']");
    this.influencerTab = page.locator("//div[.='Influencers']");
    this.primaryTab = page.locator("//div[.='Primary']");
    this.personalProfileTab = page.locator("//div[.='Personal Profile' and @class='flex-1 flex items-center justify-center text-center select-none h-12 px-3 rounded-tag-border transition-colors duration-150 cursor-pointer text-content leading-130 text-text-main-secondary bg-surface-component-interaction-default hover:bg-surface-component-interaction-hover']");
    this.cognitiveProfileTab = page.locator("//div[.='Cognitive Profile' and @class='flex-1 flex items-center justify-center text-center select-none h-12 px-3 rounded-tag-border transition-colors duration-150 cursor-pointer text-content leading-130 text-text-main-secondary bg-surface-component-interaction-default hover:bg-surface-component-interaction-hover']");
    this.categoryPreferenceTab = page.locator("//div[.='Category Preference' and @class='flex-1 flex items-center justify-center text-center select-none h-12 px-3 rounded-tag-border transition-colors duration-150 cursor-pointer text-content leading-130 text-text-main-secondary bg-surface-component-interaction-default hover:bg-surface-component-interaction-hover']");
    this.purchaseDynamicsTab = page.locator("//div[.='Purchase Dynamics' and @class='flex-1 flex items-center justify-center text-center select-none h-12 px-3 rounded-tag-border transition-colors duration-150 cursor-pointer text-content leading-130 text-text-main-secondary bg-surface-component-interaction-default hover:bg-surface-component-interaction-hover']");
    this.channelsTouchpointsTab = page.locator("//div[.='Channels & Touchpoints' and @class='flex-1 flex items-center justify-center text-center select-none h-12 px-3 rounded-tag-border transition-colors duration-150 cursor-pointer text-content leading-130 text-text-main-secondary bg-surface-component-interaction-default hover:bg-surface-component-interaction-hover']");
    this.btnEditMindset = page.locator("//p[.=' Edit mindset ']");
    this.chatMindset = page.locator("//input[@placeholder='Build a Mindset']");
    this.btnChatMindsetSend = page.locator("//input[@placeholder='Build a Mindset']/following-sibling::div[1]");
    this.genNewMindsetLoading = page.locator("//div[@class='relative overflow-hidden bg-skeleton h-4 w-full mb-3']");
    this.nameLoading = page.locator("//div[@class='relative overflow-hidden h-4 w-full bg-[#dc7f80]']");
    this.btnBackToMindsetOverview = page.locator("//p[.=' Back to Mindsets Overview & Opportunity ']");
    // Ellipsis (...) button in the mindset detail header (three-dots icon).
    this.btnEllipsisMindset = page.locator("//button[.//*[local-name()='path' and @d='M7.5 11.5h1v1h-1zM11.5 11.5h1v1h-1zM15.5 11.5h1v1h-1z']]");
    // Mindset name text input inside the Edit mindset panel.
    this.txtMindsetName = page.locator("//label[normalize-space()='Mindset name']/following::input[@type='text'][1]");
    // Hidden avatar file input inside the Edit mindset panel.
    this.inputMindsetAvatar = page.locator("//input[@type='file' and @accept='image/*']");
    this.btnSaveMindset = page.getByRole('button', { name: 'Save', exact: true }).first();

    // Ambition
    this.ambitionPageTitle = page.locator("//h1[normalize-space(.)='Ambition']");
    this.ambitionSummaryTitle = page.locator("//div[normalize-space(.)='Ambition Summary']");
    this.ambitionSummaryAddLink = page.locator("//*[normalize-space(.)='Ambition Summary']/following::span[normalize-space(.)='Click to add'][1]");
    // Ellipsis on the Ambition Summary (dark) card
    this.ambitionSummaryEllipsis = page.locator("//div[contains(@class,'bg-surface-neutral-inverse')]//*[local-name()='svg' and contains(@class,'text-icon-main-inverse')]");
    // Four pillar cards (anchors)
    this.pillarBusinessCard = page.locator("//a[contains(@href,'/ambition/business')]");
    this.pillarBrandCard = page.locator("//a[contains(@href,'/ambition/brand')]");
    this.pillarCustomerCard = page.locator("//a[contains(@href,'/ambition/customer')]");
    this.pillarTechDataCard = page.locator("//a[contains(@href,'/ambition/tech-and-data')]");
    // Objectives section
    this.objectivesTitle = page.locator("//div[normalize-space(.)='Objectives']");
    this.objectivesEditLink = page.locator("//*[normalize-space(.)='Objectives']/following::span[normalize-space(.)='Click to edit'][1]");
    this.objectivesEllipsis = page.locator("//div[contains(@class,'!bg-[#f0f0f0]')]//*[local-name()='svg' and not(contains(@class,'text-icon-main-inverse'))][1]");
    // Ambition chat (right side panel)
    this.chatAmbition = page.locator("//input[@placeholder='Message to AI']");
    this.btnChatAmbitionSend = page.locator("//input[@placeholder='Message to AI']/following-sibling::div[1]");
    this.ambitionChatUnavailable = page.locator("//*[contains(normalize-space(.),'Ambition chatbot is currently unavailable')]");
    // Collapse/expand chat panel button (chevron at top-left of the Ambition chat panel)
    this.btnToggleAmbitionChatPanel = page.locator("//div[@class='shrink-0 size-8 rounded-full flex justify-center items-center bg-grey-100 cursor-pointer mt-5 ml-5']");
    // Left-menu Ambition sub-items (visible when Ambition section is expanded/hovered)
    this.subMenuAmbitionBusiness = page.locator("//ul//li//p[normalize-space(.)='Business']");
    this.subMenuAmbitionBrand = page.locator("//ul//li//p[normalize-space(.)='Brand']");
    this.subMenuAmbitionCustomer = page.locator("//ul//li//p[normalize-space(.)='Customer']");
    this.subMenuAmbitionTechData = page.locator("//ul//li//p[normalize-space(.)='Tech & Data']");

    // Generic/common locators
    this.ellipsisDropdown = page.locator('.v-popper--theme-dropdown');
    this.editProjectTitle = page.locator('text=Edit project');
    this.manageTeamMembersTitle = page.locator('text=Manage team members');
    this.fileInput = page.locator("//input[@type='file']");
  }

  // Member option in the "Add team members" suggestion dropdown.
  // Two DOM variants exist: dashboard popup uses <li>, project popup uses <div>.
  // `.or()` lets the same helper work for both, so callers don't care which UI they're on.
  teamMemberOption(memberName: string): Locator {
    const liOption = this.page.locator('li.cursor-pointer').filter({ hasText: memberName });
    const divOption = this.page.locator(`div.cursor-pointer:has(> div:text-is("${memberName}"))`);
    return liOption.or(divOption).first();
  }

  focusMarketOption(marketName: string): Locator {
    return this.page.locator(`//li[normalize-space(.)='${marketName}']//label | //label[normalize-space(.)='${marketName}']`).first();
  }

  dropdownOption(text: string): Locator {
    return this.page.locator(`//li[normalize-space(.)='${text}'] | //div[contains(@class,'cursor-pointer') and normalize-space(.)='${text}']`).first();
  }

  // Competitor Setting popup: clickable label row for a given competitor name (toggles its checkbox).
  competitorOption(name: string): Locator {
    const xpathLiteral = xpathString(name);
    return this.page.locator(`//label[contains(@class,'cursor-pointer')][.//p[normalize-space(.)=${xpathLiteral}]]`).first();
  }

  // Outdated red exclamation icon shown on a component (e.g. "Competitor's Brand Attribute",
  // "Brand Asset Valuator") after a related re-generate makes its data stale.
  outdateIcon(title: string): Locator {
    const xpathLiteral = xpathString(title);
    return this.page.locator(
      `//*[normalize-space(.)=${xpathLiteral}]/ancestor::*[.//div[@class='absolute -top-2 -right-2 pointer-events-none']][1]//div[@class='absolute -top-2 -right-2 pointer-events-none']`
    );
  }

  // Ellipsis (...) button scoped to the component card that has the given title
  // (e.g. "Market Share & Trends", "Competitor's Brand Attribute", "Brand Asset Valuator").
  // The card has two buttons in its header: "Re-generate" (contains <p>) and the ellipsis
  // (icon only, no <p>). We pick the ellipsis by excluding any button with a <p> descendant.
  componentEllipsis(title: string): Locator {
    const xpathLiteral = xpathString(title);
    return this.page.locator(
      `//*[normalize-space(.)=${xpathLiteral}]/ancestor::*[.//button[not(.//p)]][1]//button[not(.//p)]`
    ).first();
  }

  // All competitor name texts currently listed in the open Competitor Setting popup.
  get competitorOptionNames(): Locator {
    return this.page.locator("//label[contains(@class,'cursor-pointer')]//p");
  }

  // The whole component card (ancestor container) by its title — useful to scope
  // queries (chart labels, legend text, etc.) inside that single component.
  // The header container holds the buttons; the body (legend / "Data not available …")
  // is its sibling — so the card root is the PARENT of that header container.
  componentCard(title: string): Locator {
    const xpathLiteral = xpathString(title);
    return this.page.locator(
      `//*[normalize-space(.)=${xpathLiteral}]/ancestor::*[.//button[not(.//p)]][1]/parent::*`
    ).first();
  }
}

// Build an XPath string literal that safely contains single and/or double quotes.
function xpathString(value: string): string {
  if (!value.includes("'")) return `'${value}'`;
  if (!value.includes('"')) return `"${value}"`;
  const parts = value.split("'").map((p) => `'${p}'`);
  return `concat(${parts.join(", \"'\", ")})`;
}
