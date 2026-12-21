/** Display-only references from matching Open Library edition pages and their
 * linked cover IDs. Never use these references as the user's chosen edition.
 * Prefer CoverID; OLID and ISBN are fallback paths for suggested thumbnails.
 */
export const suggestionThumbnails:Record<string,{editionKey:string;coverId:number}>={
  'sug-1':{editionKey:'OL32029023M',coverId:11065702},
  'sug-2':{editionKey:'OL18197720M',coverId:8579191},
  'sug-3':{editionKey:'OL51694392M',coverId:14625893},
  'sug-4':{editionKey:'OL10451344M',coverId:13233690},
  'sug-5':{editionKey:'OL27700871M',coverId:9137127},
  'sug-6':{editionKey:'OL26452600M',coverId:12373902},
  'sug-7':{editionKey:'OL23269355M',coverId:15246098},
  'sug-8':{editionKey:'OL7290370M',coverId:15166938},
  'sug-9':{editionKey:'OL7962603M',coverId:10580336},
  'sug-10':{editionKey:'OL7441552M',coverId:243366},
  'sug-11':{editionKey:'OL23006040M',coverId:9255218},
  'sug-12':{editionKey:'OL26499573M',coverId:11085991},
  'sug-13':{editionKey:'OL63341308M',coverId:15288818},
  'sug-14':{editionKey:'OL26398327M',coverId:8095557},
  'sug-15':{editionKey:'OL773050M',coverId:10144473},
  'sug-16':{editionKey:'OL9143910M',coverId:13746767},
  'sug-17':{editionKey:'OL28367432M',coverId:10306678},
  'sug-18':{editionKey:'OL46917128M',coverId:14503521},
  'sug-19':{editionKey:'OL9163207M',coverId:8176059},
  'sug-20':{editionKey:'OL1004410M',coverId:123152},
};
